package com.campusarena.controller;

import com.campusarena.model.ExamAttempt;
import com.campusarena.service.ExamAttemptService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exam-attempts")
@CrossOrigin(origins = "*")
public class ExamAttemptController {

    private final ExamAttemptService service;

    public ExamAttemptController(ExamAttemptService service) {
        this.service = service;
    }

    @GetMapping
    public List<ExamAttempt> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExamAttempt> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/results")
    public ResponseEntity<?> getResults(@PathVariable Integer id) {
        try {
            return ResponseEntity.ok(service.getAttemptResultDetails(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/student/{studentId}")
    public List<ExamAttempt> getByStudent(@PathVariable Integer studentId) {
        return service.findByStudentId(studentId);
    }

    @GetMapping("/competition/{competitionId}")
    public List<ExamAttempt> getByCompetition(@PathVariable Integer competitionId) {
        return service.findByCompetitionId(competitionId);
    }

    @GetMapping("/active")
    public ResponseEntity<?> getActiveAttempt(@RequestParam Integer studentId, @RequestParam Integer competitionId) {
        return service.findActiveAttempt(studentId, competitionId)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/start")
    public ResponseEntity<?> startAttempt(@RequestBody Map<String, Object> req) {
        try {
            Integer studentId = req.get("studentId") instanceof Number ? ((Number) req.get("studentId")).intValue() : null;
            Integer competitionId = req.get("competitionId") instanceof Number ? ((Number) req.get("competitionId")).intValue() : null;

            if (studentId == null || competitionId == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "studentId and competitionId are required"));
            }

            ExamAttempt attempt = service.startOrResumeAttempt(studentId, competitionId);
            return ResponseEntity.ok(attempt);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/save-answer")
    public ResponseEntity<?> saveAnswer(@PathVariable Integer id, @RequestBody Map<String, Object> req) {
        try {
            Integer challengeId = req.get("challengeId") instanceof Number ? ((Number) req.get("challengeId")).intValue() : null;
            String answer = req.get("answer") != null ? String.valueOf(req.get("answer")) : "";
            Boolean markedForReview = Boolean.TRUE.equals(req.get("markedForReview"));

            if (challengeId == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "challengeId is required"));
            }

            ExamAttempt attempt = service.saveAnswer(id, challengeId, answer, markedForReview);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "attemptId", attempt.getAttemptId(),
                    "status", attempt.getStatus(),
                    "deadline", attempt.getDeadline()
            ));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/record-violation")
    public ResponseEntity<?> recordViolation(@PathVariable Integer id, @RequestBody(required = false) Map<String, String> req) {
        try {
            String type = req != null ? req.get("violationType") : "TAB_SWITCH";
            String details = req != null ? req.get("details") : "Focus lost";

            ExamAttempt attempt = service.recordViolation(id, type, details);
            return ResponseEntity.ok(Map.of(
                    "violationsCount", attempt.getViolationsCount(),
                    "status", attempt.getStatus()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<?> submitAttempt(@PathVariable Integer id, @RequestBody(required = false) Map<String, Object> req) {
        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> finalAnswers = req != null && req.get("answers") instanceof Map
                    ? (Map<String, Object>) req.get("answers")
                    : null;

            ExamAttempt submitted = service.submitAttempt(id, finalAnswers);
            return ResponseEntity.ok(service.getAttemptResultDetails(submitted.getAttemptId()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", e.getMessage()));
        }
    }
}
