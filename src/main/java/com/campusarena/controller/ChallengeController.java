package com.campusarena.controller;

import com.campusarena.model.Challenge;
import com.campusarena.service.ChallengeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/challenges")
@CrossOrigin(origins = "*")
public class ChallengeController {
    private final ChallengeService service;

    public ChallengeController(ChallengeService service) {
        this.service = service;
    }

    @GetMapping
    public List<Challenge> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Challenge> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader(value = "X-User-Role", required = false) String role, @RequestBody Challenge item) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to create challenges.");
        }
        try {
            Challenge created = service.save(item);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException ex) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Validation Error");
            err.put("message", ex.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@RequestHeader(value = "X-User-Role", required = false) String role, @PathVariable Integer id, @RequestBody Challenge item) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to update challenges.");
        }
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        try {
            item.setChallengeId(id);
            return ResponseEntity.ok(service.save(item));
        } catch (IllegalArgumentException ex) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Validation Error");
            err.put("message", ex.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PostMapping("/{id}/archive")
    public ResponseEntity<?> archive(@RequestHeader(value = "X-User-Role", required = false) String role, @PathVariable Integer id) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to archive challenges.");
        }
        return service.archiveById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@RequestHeader(value = "X-User-Role", required = false) String role, @PathVariable Integer id) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to delete challenges.");
        }
        if (service.findById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        if (service.hasExistingSubmissions(id)) {
            int count = service.getSubmissionsCount(id);
            Map<String, Object> res = new HashMap<>();
            res.put("success", false);
            res.put("canDelete", false);
            res.put("canArchive", true);
            res.put("submissionsCount", count);
            res.put("message", "Cannot delete challenge #" + id + " because it has " + count + " historical student submission(s). To protect candidate grading records, you can set its status to Draft instead.");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(res);
        }

        boolean deleted = service.deleteById(id);
        if (deleted) {
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("message", "Challenge #" + id + " deleted successfully.");
            return ResponseEntity.ok(res);
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
