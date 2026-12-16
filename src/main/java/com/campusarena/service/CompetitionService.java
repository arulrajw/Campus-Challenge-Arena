package com.campusarena.service;

import com.campusarena.model.Challenge;
import com.campusarena.model.Competition;
import com.campusarena.model.CompetitionRegistration;
import com.campusarena.model.ExamAttempt;
import com.campusarena.repository.CompetitionRegistrationRepository;
import com.campusarena.repository.CompetitionRepository;
import com.campusarena.repository.ExamAttemptRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CompetitionService {
    private final CompetitionRepository repository;
    private final CompetitionRegistrationRepository registrationRepository;
    private final ChallengeService challengeService;
    private final ExamAttemptRepository examAttemptRepository;

    public CompetitionService(CompetitionRepository repository,
                              CompetitionRegistrationRepository registrationRepository,
                              ChallengeService challengeService,
                              ExamAttemptRepository examAttemptRepository) {
        this.repository = repository;
        this.registrationRepository = registrationRepository;
        this.challengeService = challengeService;
        this.examAttemptRepository = examAttemptRepository;
    }

    private void populateExtraData(Competition c) {
        if (c == null) return;
        List<CompetitionRegistration> regs = registrationRepository.findByCompetitionId(c.getCompetitionId());
        c.setParticipantCount(regs != null ? regs.size() : 0);
        if (c.getDurationMinutes() == null || c.getDurationMinutes() <= 0) {
            c.setDurationMinutes(60);
        }
        List<Challenge> challenges = challengeService.findByCompetitionId(c.getCompetitionId());
        c.setQuestions(challenges != null ? challenges : new ArrayList<>());
    }

    public List<Competition> findAll() {
        List<Competition> list = repository.findAll();
        list.forEach(this::populateExtraData);
        return list;
    }

    public Optional<Competition> findById(Integer id) {
        Optional<Competition> opt = repository.findById(id);
        opt.ifPresent(this::populateExtraData);
        return opt;
    }

    @Transactional
    public Competition save(Competition item) {
        if (item == null) throw new IllegalArgumentException("Competition must not be null");

        // Server-side validation
        if (item.getCompetitionName() == null || item.getCompetitionName().trim().isEmpty()) {
            throw new IllegalArgumentException("Competition name is required.");
        }
        if (item.getCompetitionType() == null || item.getCompetitionType().trim().isEmpty()) {
            item.setCompetitionType("Coding");
        }
        if (item.getStartTime() == null) {
            item.setStartTime(LocalDateTime.now());
        }
        if (item.getEndTime() == null) {
            item.setEndTime(item.getStartTime().plusDays(7));
        }
        if (item.getEndTime().isBefore(item.getStartTime())) {
            throw new IllegalArgumentException("End date and time must be after start date and time.");
        }
        if (item.getRegistrationStartTime() != null && item.getRegistrationEndTime() != null) {
            if (item.getRegistrationEndTime().isBefore(item.getRegistrationStartTime())) {
                throw new IllegalArgumentException("Registration end date must be after registration start date.");
            }
        }
        if (item.getMaxParticipants() <= 0) {
            item.setMaxParticipants(100);
        }
        if (item.getTeamSizeLimit() == null || item.getTeamSizeLimit() <= 0) {
            item.setTeamSizeLimit(1);
        }
        if (item.getDurationMinutes() == null || item.getDurationMinutes() <= 0) {
            item.setDurationMinutes(60);
        }
        if (item.getCompetitionStatus() == null || item.getCompetitionStatus().trim().isEmpty()) {
            item.setCompetitionStatus("ACTIVE");
        }
        if (item.getPublicationStatus() == null || item.getPublicationStatus().trim().isEmpty()) {
            item.setPublicationStatus("PUBLISHED");
        }

        if (item.getCreatedAt() == null) {
            item.setCreatedAt(LocalDateTime.now());
        }
        item.setUpdatedAt(LocalDateTime.now());

        List<Challenge> questionsToSave = item.getQuestions();
        Competition saved = repository.save(item);

        if (questionsToSave != null && !questionsToSave.isEmpty()) {
            for (Challenge q : questionsToSave) {
                q.setCompetitionId(saved.getCompetitionId());
                if (q.getPoints() <= 0) {
                    q.setPoints("CODING".equalsIgnoreCase(q.getQuestionType()) ? 100 : 20);
                }
                challengeService.save(q);
            }
        }

        populateExtraData(saved);
        return saved;
    }

    public boolean hasExistingActivity(Integer id) {
        List<CompetitionRegistration> regs = registrationRepository.findByCompetitionId(id);
        if (regs != null && !regs.isEmpty()) return true;

        List<ExamAttempt> attempts = examAttemptRepository.findByCompetitionId(id);
        if (attempts != null && !attempts.isEmpty()) return true;

        return false;
    }

    public int getRegistrationsCount(Integer id) {
        List<CompetitionRegistration> regs = registrationRepository.findByCompetitionId(id);
        return regs != null ? regs.size() : 0;
    }

    public int getAttemptsCount(Integer id) {
        List<ExamAttempt> attempts = examAttemptRepository.findByCompetitionId(id);
        return attempts != null ? attempts.size() : 0;
    }

    @Transactional
    public Optional<Competition> archiveById(Integer id) {
        Optional<Competition> opt = repository.findById(id);
        if (opt.isPresent()) {
            Competition c = opt.get();
            c.setCompetitionStatus("CANCELLED");
            c.setPublicationStatus("ARCHIVED");
            c.setUpdatedAt(LocalDateTime.now());
            repository.save(c);
            populateExtraData(c);
            return Optional.of(c);
        }
        return Optional.empty();
    }

    @Transactional
    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;

        // If activity exists, do not destructively delete
        if (hasExistingActivity(id)) {
            return false;
        }

        // Delete associated challenges
        List<Challenge> challenges = challengeService.findByCompetitionId(id);
        if (challenges != null) {
            for (Challenge ch : challenges) {
                challengeService.deleteById(ch.getChallengeId());
            }
        }
        repository.deleteById(id);
        return true;
    }
}
