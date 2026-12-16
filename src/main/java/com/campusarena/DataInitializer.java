package com.campusarena;

import com.campusarena.model.UserAccount;
import com.campusarena.repository.UserAccountRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserAccountRepository userAccountRepository;

    public DataInitializer(UserAccountRepository userAccountRepository) {
        this.userAccountRepository = userAccountRepository;
    }

    @Override
    public void run(String... args) {
        try {
            initAdminUser();
        } catch (Exception e) {
            System.err.println("DataInitializer error: " + e.getMessage());
        }
    }

    private void initAdminUser() {
        if (userAccountRepository.findByEmail("admin@campus.edu").isEmpty()) {
            UserAccount admin = new UserAccount();
            admin.setUsername("admin");
            admin.setEmail("admin@campus.edu");
            admin.setPasswordHash("ARENA2026");
            admin.setRole("ADMIN");
            admin.setAccountStatus("ACTIVE");
            admin.setCreatedAt(LocalDateTime.now());
            userAccountRepository.save(admin);
        }
    }
}
