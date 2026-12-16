package com.campusarena.service;

import com.campusarena.model.UserAccount;
import com.campusarena.repository.UserAccountRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class UserAccountService {
    private final UserAccountRepository repository;

    public UserAccountService(UserAccountRepository repository) {
        this.repository = repository;
    }

    public List<UserAccount> findAll() {
        return repository.findAll();
    }

    public Optional<UserAccount> findById(Integer id) {
        return repository.findById(id);
    }

    public Optional<UserAccount> findByEmail(String email) {
        return repository.findByEmail(email);
    }

    public Optional<UserAccount> findByUsername(String username) {
        return repository.findByUsername(username);
    }

    public Optional<UserAccount> authenticate(String email, String password) {
        Optional<UserAccount> accountOpt = repository.findByEmail(email);
        if (accountOpt.isPresent() && accountOpt.get().getPasswordHash() != null &&
            accountOpt.get().getPasswordHash().equals(password)) {
            return accountOpt;
        }
        return Optional.empty();
    }

    public UserAccount save(UserAccount item) {
        if (item == null) throw new IllegalArgumentException("UserAccount must not be null");
        if (item.getCreatedAt() == null) {
            item.setCreatedAt(LocalDateTime.now());
        }
        if (item.getAccountStatus() == null) {
            item.setAccountStatus("ACTIVE");
        }
        return repository.save(item);
    }

    public boolean deleteById(Integer id) {
        if (!repository.existsById(id)) return false;
        repository.deleteById(id);
        return true;
    }
}
