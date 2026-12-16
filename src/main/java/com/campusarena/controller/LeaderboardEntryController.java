package com.campusarena.controller;

import com.campusarena.model.LeaderboardEntry;
import com.campusarena.service.LeaderboardEntryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
@CrossOrigin(origins = "*")
public class LeaderboardEntryController {
    private final LeaderboardEntryService service;

    public LeaderboardEntryController(LeaderboardEntryService service) {
        this.service = service;
    }

    @GetMapping
    public List<LeaderboardEntry> getAll() {
        return service.findAll();
    }

    @GetMapping("/{studentId}")
    public ResponseEntity<LeaderboardEntry> getByStudentId(@PathVariable Integer studentId) {
        return service.findByStudentId(studentId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<LeaderboardEntry> createOrUpdate(@RequestBody LeaderboardEntry entry) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(entry));
    }

    @DeleteMapping("/{studentId}")
    public ResponseEntity<Void> delete(@PathVariable Integer studentId) {
        return service.deleteByStudentId(studentId)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }
}
