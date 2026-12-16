package com.campusarena.repository;

import com.campusarena.model.AdminDashboardStats;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface AdminDashboardStatsRepository extends JpaRepository<AdminDashboardStats, Integer> {
}
