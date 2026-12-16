package com.campusarena.service;

import com.campusarena.model.Competition;
import com.campusarena.model.CompetitionRegistration;
import com.campusarena.model.Student;
import com.campusarena.repository.CompetitionRegistrationRepository;
import com.campusarena.repository.CompetitionRepository;
import com.campusarena.repository.StudentRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CompetitionRegistrationService {
    private final CompetitionRegistrationRepository repository;
    private final StudentRepository studentRepository;
    private final CompetitionRepository competitionRepository;

    public CompetitionRegistrationService(CompetitionRegistrationRepository repository,
                                          StudentRepository studentRepository,
                                          CompetitionRepository competitionRepository) {
        this.repository = repository;
        this.studentRepository = studentRepository;
        this.competitionRepository = competitionRepository;
    }

    private void populateJoinedFields(CompetitionRegistration r) {
        if (r == null) return;
        if (r.getStudentId() != null) {
            studentRepository.findById(r.getStudentId()).ifPresent(st -> {
                r.setStudentName(st.getStudentName());
                r.setStudentEmail(st.getEmail());
                r.setDepartment(st.getDepartment());
                r.setYearOfStudy(st.getYearOfStudy());
            });
        }
        if (r.getCompetitionId() != null) {
            competitionRepository.findById(r.getCompetitionId()).ifPresent(c -> {
                r.setCompetitionName(c.getCompetitionName());
            });
        }
    }

    public List<CompetitionRegistration> findAll() {
        List<CompetitionRegistration> list = repository.findAll();
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Optional<CompetitionRegistration> findById(Integer id) {
        Optional<CompetitionRegistration> opt = repository.findById(id);
        opt.ifPresent(this::populateJoinedFields);
        return opt;
    }

    public List<CompetitionRegistration> findByStudentId(Integer studentId) {
        List<CompetitionRegistration> list = repository.findByStudentId(studentId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public List<CompetitionRegistration> findByCompetitionId(Integer competitionId) {
        List<CompetitionRegistration> list = repository.findByCompetitionId(competitionId);
        list.forEach(this::populateJoinedFields);
        return list;
    }

    public Optional<CompetitionRegistration> findByCompetitionIdAndStudentId(Integer competitionId, Integer studentId) {
        Optional<CompetitionRegistration> opt = repository.findByCompetitionIdAndStudentId(competitionId, studentId);
        opt.ifPresent(this::populateJoinedFields);
        return opt;
    }

    public CompetitionRegistration save(CompetitionRegistration item) {
        if (item == null) throw new IllegalArgumentException("CompetitionRegistration must not be null");
        if (item.getRegistrationTime() == null) {
            item.setRegistrationTime(LocalDateTime.now());
        }
        if (item.getParticipationStatus() == null) {
            item.setParticipationStatus("REGISTERED");
        }
        if (item.getStudentId() == null) {
            List<Student> students = studentRepository.findAll();
            if (!students.isEmpty()) {
                item.setStudentId(students.get(0).getStudentId());
            }
        }
        CompetitionRegistration saved = repository.save(item);
        populateJoinedFields(saved);
        return saved;
    }

    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }
}





