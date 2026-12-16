package com.campusarena.service;

import com.campusarena.model.ChallengeOption;
import com.campusarena.repository.ChallengeOptionRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ChallengeOptionService {
    private final ChallengeOptionRepository repository;

    public ChallengeOptionService(ChallengeOptionRepository repository) {
        this.repository = repository;
    }

    public List<ChallengeOption> findAll() {
        return repository.findAll();
    }

    public Optional<ChallengeOption> findById(Integer id) {
        return repository.findById(id);
    }

    public List<ChallengeOption> findByChallengeId(Integer challengeId) {
        return repository.findByChallengeId(challengeId);
    }

    public ChallengeOption save(ChallengeOption item) {
        if (item == null) throw new IllegalArgumentException("ChallengeOption must not be null");
        return repository.save(item);
    }

    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }
}
