package com.campusarena.service;

import com.campusarena.model.StudentDashboardStats;
import com.campusarena.model.Submission;
import com.campusarena.repository.CompetitionRegistrationRepository;
import com.campusarena.repository.CompetitionRepository;
import com.campusarena.repository.SubmissionRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class StudentDashboardStatsService {
    private final CompetitionRepository competitionRepo;
    private final CompetitionRegistrationRepository regRepo;
    private final SubmissionRepository submissionRepo;

    public StudentDashboardStatsService(CompetitionRepository competitionRepo,
                                       CompetitionRegistrationRepository regRepo,
                                       SubmissionRepository submissionRepo) {
        this.competitionRepo = competitionRepo;
        this.regRepo = regRepo;
        this.submissionRepo = submissionRepo;
    }

    public StudentDashboardStats getStats(Integer studentId) {
        StudentDashboardStats stats = new StudentDashboardStats();
        stats.setTotalAvailableCompetitions((int) competitionRepo.count());

        if (studentId != null) {
            stats.setRegisteredCompetitions(regRepo.findByStudentId(studentId).size());
            List<Submission> subs = submissionRepo.findByStudentId(studentId);
            stats.setChallengesCompleted(subs.size());
            int points = subs.stream().mapToInt(Submission::getScore).sum();
            stats.setTotalPointsEarned(points);
        }
        return stats;
    }

    public StudentDashboardStats saveStats(Integer studentId, StudentDashboardStats stats) {
        return stats;
    }
}
