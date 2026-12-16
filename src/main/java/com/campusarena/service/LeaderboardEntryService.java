package com.campusarena.service;

import com.campusarena.model.LeaderboardEntry;
import com.campusarena.repository.LeaderboardEntryRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class LeaderboardEntryService {
    private final LeaderboardEntryRepository repository;

    public LeaderboardEntryService(LeaderboardEntryRepository repository) {
        this.repository = repository;
    }

    public List<LeaderboardEntry> findAll() {
        return repository.findAll();
    }

    public Optional<LeaderboardEntry> findById(Integer id) {
        return repository.findById(id);
    }

    public Optional<LeaderboardEntry> findByStudentId(Integer studentId) {
        return repository.findById(studentId);
    }

    public LeaderboardEntry save(LeaderboardEntry item) {
        if (item == null) throw new IllegalArgumentException("LeaderboardEntry must not be null");
        return repository.save(item);
    }

    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }

    public boolean deleteByStudentId(Integer studentId) {
        return deleteById(studentId);
    }
}
