package com.campusarena.controller;

import com.campusarena.model.AdminDashboardStats;
import com.campusarena.service.AdminDashboardStatsService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin-dashboard-stats")
@CrossOrigin(origins = "*")
public class AdminDashboardStatsController {
    private final AdminDashboardStatsService service;

    public AdminDashboardStatsController(AdminDashboardStatsService service) {
        this.service = service;
    }

    @GetMapping
    public AdminDashboardStats getStats() {
        return service.getStats();
    }
}
