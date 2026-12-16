package com.campusarena.service;

import com.campusarena.model.AdminDashboardStats;
import com.campusarena.model.Challenge;
import com.campusarena.model.Competition;
import com.campusarena.repository.*;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminDashboardStatsService {
    private final StudentRepository studentRepo;
    private final CompetitionRepository competitionRepo;
    private final CompetitionRegistrationRepository regRepo;
    private final SubmissionRepository submissionRepo;
    private final ChallengeRepository challengeRepo;

    public AdminDashboardStatsService(StudentRepository studentRepo,
                                     CompetitionRepository competitionRepo,
                                     CompetitionRegistrationRepository regRepo,
                                     SubmissionRepository submissionRepo,
                                     ChallengeRepository challengeRepo) {
        this.studentRepo = studentRepo;
        this.competitionRepo = competitionRepo;
        this.regRepo = regRepo;
        this.submissionRepo = submissionRepo;
        this.challengeRepo = challengeRepo;
    }

    public AdminDashboardStats getStats() {
        AdminDashboardStats stats = new AdminDashboardStats();
        stats.setTotalStudents((int) studentRepo.count());
        stats.setTotalCompetitions((int) competitionRepo.count());
        stats.setTotalRegistrations((int) regRepo.count());
        stats.setTotalSubmissions((int) submissionRepo.count());

        List<Competition> comps = competitionRepo.findAll();
        long active = comps.stream()
                .filter(c -> "ACTIVE".equalsIgnoreCase(c.getCompetitionStatus()) || "LIVE".equalsIgnoreCase(c.getCompetitionStatus()))
                .count();
        stats.setActiveCompetitions((int) active);

        long upcoming = comps.stream()
                .filter(c -> "UPCOMING".equalsIgnoreCase(c.getCompetitionStatus()))
                .count();
        stats.setUpcomingCompetitions((int) upcoming);

        long completed = comps.stream()
                .filter(c -> "COMPLETED".equalsIgnoreCase(c.getCompetitionStatus()))
                .count();
        stats.setCompletedCompetitions((int) completed);

        long pending = submissionRepo.findAll().stream()
                .filter(s -> "PENDING".equalsIgnoreCase(s.getEvaluationStatus()) || "UNDER_REVIEW".equalsIgnoreCase(s.getEvaluationStatus()))
                .count();
        stats.setPendingEvaluations((int) pending);

        List<Challenge> challenges = challengeRepo.findAll();
        stats.setTotalChallenges(challenges.size());

        long drafts = challenges.stream()
                .filter(ch -> "DRAFT".equalsIgnoreCase(ch.getPublicationStatus()))
                .count();
        stats.setDraftChallenges((int) drafts);
        stats.setPublishedChallenges(challenges.size() - (int) drafts);

        // Recent competitions
        List<Competition> recentComps = comps.stream()
                .sorted(Comparator.comparing(Competition::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .collect(Collectors.toList());
        stats.setRecentCompetitions(recentComps);

        // Recent challenges
        List<Challenge> recentChs = challenges.stream()
                .sorted(Comparator.comparing(Challenge::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(5)
                .collect(Collectors.toList());
        stats.setRecentChallenges(recentChs);

        return stats;
    }
}
