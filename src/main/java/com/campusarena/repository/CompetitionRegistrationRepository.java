package com.campusarena.repository;

import com.campusarena.model.CompetitionRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompetitionRegistrationRepository extends JpaRepository<CompetitionRegistration, Integer> {
    List<CompetitionRegistration> findByStudentId(Integer studentId);
    List<CompetitionRegistration> findByCompetitionId(Integer competitionId);
    Optional<CompetitionRegistration> findByCompetitionIdAndStudentId(Integer competitionId, Integer studentId);
}
