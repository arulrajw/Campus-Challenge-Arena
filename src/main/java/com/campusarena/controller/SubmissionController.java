package com.campusarena.controller;

import com.campusarena.model.Submission;
import com.campusarena.service.SubmissionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@CrossOrigin(origins = "*")
public class SubmissionController {
    private final SubmissionService service;

    public SubmissionController(SubmissionService service) {
        this.service = service;
    }

    @GetMapping
    public List<Submission> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Submission> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Submission> create(@RequestBody Submission item) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(item));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Submission> update(@PathVariable Integer id, @RequestBody Submission item) {
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        item.setSubmissionId(id);
        return ResponseEntity.ok(service.save(item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        return service.deleteById(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
