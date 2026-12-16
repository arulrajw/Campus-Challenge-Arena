package com.campusarena.controller;

import com.campusarena.model.Competition;
import com.campusarena.service.CompetitionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/competitions")
@CrossOrigin(origins = "*")
public class CompetitionController {
    private final CompetitionService service;

    public CompetitionController(CompetitionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Competition> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Competition> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader(value = "X-User-Role", required = false) String role, @RequestBody Competition item) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to create competitions.");
        }
        try {
            Competition created = service.save(item);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException ex) {
            Map<String, Object> err = new HashMap<>();
            err.put("error", "Validation Error");
            err.put("message", ex.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@RequestHeader(value = "X-User-Role", required = false) String role, @PathVariable Integer id, @RequestBody Competition item) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to update competitions.");
        }
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        try {
            item.setCompetitionId(id);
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
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to archive competitions.");
        }
        return service.archiveById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@RequestHeader(value = "X-User-Role", required = false) String role, @PathVariable Integer id) {
        if ("student".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access denied. Only administrators have rights to delete competitions.");
        }
        if (service.findById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        if (service.hasExistingActivity(id)) {
            int regs = service.getRegistrationsCount(id);
            int attempts = service.getAttemptsCount(id);
            Map<String, Object> res = new HashMap<>();
            res.put("success", false);
            res.put("canDelete", false);
            res.put("canArchive", true);
            res.put("registrationsCount", regs);
            res.put("attemptsCount", attempts);
            res.put("message", "Cannot delete competition #" + id + " because it has " + regs + " student registration(s) and " + attempts + " exam attempt(s). To preserve academic integrity, this competition can be archived or cancelled instead.");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(res);
        }

        boolean deleted = service.deleteById(id);
        if (deleted) {
            Map<String, Object> res = new HashMap<>();
            res.put("success", true);
            res.put("message", "Competition #" + id + " deleted successfully.");
            return ResponseEntity.ok(res);
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
