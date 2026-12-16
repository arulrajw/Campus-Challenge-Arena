package com.campusarena.controller;

import com.campusarena.model.CompetitionRegistration;
import com.campusarena.service.CompetitionRegistrationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/competition-registrations")
@CrossOrigin(origins = "*")
public class CompetitionRegistrationController {
    private final CompetitionRegistrationService service;

    public CompetitionRegistrationController(CompetitionRegistrationService service) {
        this.service = service;
    }

    @GetMapping
    public List<CompetitionRegistration> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompetitionRegistration> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<CompetitionRegistration> create(@RequestBody CompetitionRegistration item) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(item));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CompetitionRegistration> update(@PathVariable Integer id, @RequestBody CompetitionRegistration item) {
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        item.setRegistrationId(id);
        return ResponseEntity.ok(service.save(item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        return service.deleteById(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
