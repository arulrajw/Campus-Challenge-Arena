package com.campusarena.repository;

import com.campusarena.model.StudentDashboardStats;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface StudentDashboardStatsRepository extends JpaRepository<StudentDashboardStats, Integer> {
}
