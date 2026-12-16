package com.campusarena.repository;

import com.campusarena.model.ExamAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExamAttemptRepository extends JpaRepository<ExamAttempt, Integer> {
    List<ExamAttempt> findByStudentId(Integer studentId);
    List<ExamAttempt> findByCompetitionId(Integer competitionId);
    List<ExamAttempt> findByStudentIdAndCompetitionId(Integer studentId, Integer competitionId);
    Optional<ExamAttempt> findFirstByStudentIdAndCompetitionIdAndStatus(Integer studentId, Integer competitionId, String status);
    List<ExamAttempt> findByStatus(String status);
}
