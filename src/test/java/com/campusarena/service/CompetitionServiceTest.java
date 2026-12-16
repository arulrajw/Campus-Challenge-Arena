package com.campusarena.service;

import com.campusarena.model.Competition;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class CompetitionServiceTest {

    private CompetitionService competitionService;

    @BeforeEach
    void setUp() {
        competitionService = new CompetitionService();
    }

    @Test
    @DisplayName("Should save and retrieve competition")
    void testSaveAndFind() {
        Competition comp = new Competition(
                null, "CodeSprint 2026", "Coding",
                "Flagship departmental coding hackathon",
                LocalDateTime.now().plusDays(1), LocalDateTime.now().plusDays(3),
                50, "ACTIVE", LocalDateTime.now()
        );

        Competition saved = competitionService.save(comp);
        assertNotNull(saved.getCompetitionId());

        Optional<Competition> found = competitionService.findById(saved.getCompetitionId());
        assertTrue(found.isPresent());
        assertEquals("CodeSprint 2026", found.get().getCompetitionName());
    }

    @Test
    @DisplayName("Should list all competitions")
    void testFindAll() {
        competitionService.save(new Competition(null, "AlgoArena", "Algorithmic", "Algo", LocalDateTime.now(), LocalDateTime.now(), 30, "UPCOMING", LocalDateTime.now()));
        List<Competition> all = competitionService.findAll();
        assertFalse(all.isEmpty());
    }
}
