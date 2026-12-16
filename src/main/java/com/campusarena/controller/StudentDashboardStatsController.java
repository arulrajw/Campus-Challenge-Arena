package com.campusarena.controller;

import com.campusarena.model.StudentDashboardStats;
import com.campusarena.service.StudentDashboardStatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/students/{studentId}/dashboard-stats")
@CrossOrigin(origins = "*")
public class StudentDashboardStatsController {
    private final StudentDashboardStatsService service;

    public StudentDashboardStatsController(StudentDashboardStatsService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<StudentDashboardStats> getStats(@PathVariable Integer studentId) {
        if (studentId == null || studentId <= 0) return ResponseEntity.badRequest().build();
        return ResponseEntity.ok(service.getStats(studentId));
    }

    @PutMapping
    public ResponseEntity<StudentDashboardStats> saveStats(
            @PathVariable Integer studentId, @RequestBody StudentDashboardStats stats) {
        if (studentId == null || studentId <= 0) return ResponseEntity.badRequest().build();
        return ResponseEntity.ok(service.saveStats(studentId, stats));
    }
}
