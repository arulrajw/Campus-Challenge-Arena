package com.campusarena.service;

import com.campusarena.model.Challenge;
import com.campusarena.model.ChallengeOption;
import com.campusarena.model.Competition;
import com.campusarena.model.Submission;
import com.campusarena.repository.ChallengeOptionRepository;
import com.campusarena.repository.ChallengeRepository;
import com.campusarena.repository.CompetitionRepository;
import com.campusarena.repository.SubmissionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ChallengeService {
    private final ChallengeRepository repository;
    private final CompetitionRepository competitionRepository;
    private final ChallengeOptionRepository challengeOptionRepository;
    private final SubmissionRepository submissionRepository;

    public ChallengeService(ChallengeRepository repository,
                          CompetitionRepository competitionRepository,
                          ChallengeOptionRepository challengeOptionRepository,
                          SubmissionRepository submissionRepository) {
        this.repository = repository;
        this.competitionRepository = competitionRepository;
        this.challengeOptionRepository = challengeOptionRepository;
        this.submissionRepository = submissionRepository;
    }

    private void populateExtraData(Challenge ch) {
        if (ch != null && ch.getChallengeId() != null) {
            List<ChallengeOption> opts = challengeOptionRepository.findByChallengeId(ch.getChallengeId());
            if (opts != null && !opts.isEmpty()) {
                ch.setOptions(opts);
            }
            if (ch.getCompetitionId() != null) {
                competitionRepository.findById(ch.getCompetitionId())
                        .ifPresent(c -> ch.setCompetitionName(c.getCompetitionName()));
            }
        }
    }

    public List<Challenge> findAll() {
        List<Challenge> list = repository.findAll();
        list.forEach(this::populateExtraData);
        return list;
    }

    public Optional<Challenge> findById(Integer id) {
        Optional<Challenge> opt = repository.findById(id);
        opt.ifPresent(this::populateExtraData);
        return opt;
    }

    public List<Challenge> findByCompetitionId(Integer competitionId) {
        List<Challenge> list = repository.findByCompetitionId(competitionId);
        list.forEach(this::populateExtraData);
        return list;
    }

    @Transactional
    public Challenge save(Challenge item) {
        if (item == null) throw new IllegalArgumentException("Challenge must not be null");

        // Server-side validation
        if (item.getChallengeTitle() == null || item.getChallengeTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("Challenge title is required.");
        }
        if (item.getQuestionDescription() == null || item.getQuestionDescription().trim().isEmpty()) {
            throw new IllegalArgumentException("Problem statement / question description is required.");
        }

        if (item.getQuestionType() == null || item.getQuestionType().trim().isEmpty()) {
            item.setQuestionType("MCQ");
        }
        if (item.getCategory() == null || item.getCategory().trim().isEmpty()) {
            item.setCategory("Algorithms");
        }
        if (item.getDifficulty() == null || item.getDifficulty().trim().isEmpty()) {
            item.setDifficulty("Medium");
        }
        if (item.getPublicationStatus() == null || item.getPublicationStatus().trim().isEmpty()) {
            item.setPublicationStatus("PUBLISHED");
        }
        if (item.getPoints() <= 0) {
            item.setPoints("CODING".equalsIgnoreCase(item.getQuestionType()) ? 100 : 20);
        }

        if (item.getCompetitionId() == null) {
            List<Competition> comps = competitionRepository.findAll();
            if (!comps.isEmpty()) {
                item.setCompetitionId(comps.get(0).getCompetitionId());
            } else {
                Competition defaultComp = new Competition();
                defaultComp.setCompetitionName("Campus Coding Arena");
                defaultComp.setCompetitionType("Coding");
                defaultComp.setDescription("Campus open coding challenge track.");
                defaultComp.setDurationMinutes(60);
                defaultComp.setStartTime(LocalDateTime.now());
                defaultComp.setEndTime(LocalDateTime.now().plusMonths(1));
                defaultComp.setMaxParticipants(500);
                defaultComp.setCompetitionStatus("ACTIVE");
                defaultComp.setCreatedAt(LocalDateTime.now());
                Competition savedComp = competitionRepository.save(defaultComp);
                item.setCompetitionId(savedComp.getCompetitionId());
            }
        }

        if (item.getCreatedAt() == null) {
            item.setCreatedAt(LocalDateTime.now());
        }
        item.setUpdatedAt(LocalDateTime.now());

        List<ChallengeOption> optionsToSave = item.getOptions();
        Challenge saved = repository.save(item);

        if (optionsToSave != null && !optionsToSave.isEmpty()) {
            // Delete existing options if this is an update
            List<ChallengeOption> existing = challengeOptionRepository.findByChallengeId(saved.getChallengeId());
            if (existing != null && !existing.isEmpty()) {
                challengeOptionRepository.deleteAll(existing);
            }
            for (ChallengeOption opt : optionsToSave) {
                opt.setChallengeId(saved.getChallengeId());
                challengeOptionRepository.save(opt);
            }
            saved.setOptions(challengeOptionRepository.findByChallengeId(saved.getChallengeId()));
        }

        populateExtraData(saved);
        return saved;
    }

    public boolean hasExistingSubmissions(Integer challengeId) {
        List<Submission> subs = submissionRepository.findByChallengeId(challengeId);
        return subs != null && !subs.isEmpty();
    }

    public int getSubmissionsCount(Integer challengeId) {
        List<Submission> subs = submissionRepository.findByChallengeId(challengeId);
        return subs != null ? subs.size() : 0;
    }

    @Transactional
    public Optional<Challenge> archiveById(Integer id) {
        Optional<Challenge> opt = repository.findById(id);
        if (opt.isPresent()) {
            Challenge ch = opt.get();
            ch.setPublicationStatus("DRAFT");
            ch.setUpdatedAt(LocalDateTime.now());
            repository.save(ch);
            populateExtraData(ch);
            return Optional.of(ch);
        }
        return Optional.empty();
    }

    @Transactional
    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;

        // If submissions exist, prevent destructive deletion to protect candidate scores & records
        if (hasExistingSubmissions(id)) {
            return false;
        }

        List<ChallengeOption> existing = challengeOptionRepository.findByChallengeId(id);
        if (existing != null && !existing.isEmpty()) {
            challengeOptionRepository.deleteAll(existing);
        }
        repository.deleteById(id);
        return true;
    }
}
