package com.campusarena.controller;

import com.campusarena.model.ChallengeOption;
import com.campusarena.service.ChallengeOptionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/challenge-options")
@CrossOrigin(origins = "*")
public class ChallengeOptionController {
    private final ChallengeOptionService service;

    public ChallengeOptionController(ChallengeOptionService service) {
        this.service = service;
    }

    @GetMapping
    public List<ChallengeOption> getAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ChallengeOption> getById(@PathVariable Integer id) {
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ChallengeOption> create(@RequestBody ChallengeOption item) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(item));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ChallengeOption> update(@PathVariable Integer id, @RequestBody ChallengeOption item) {
        if (service.findById(id).isEmpty()) return ResponseEntity.notFound().build();
        item.setOptionId(id);
        return ResponseEntity.ok(service.save(item));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        return service.deleteById(id) ? ResponseEntity.noContent().build() : ResponseEntity.notFound().build();
    }
}
