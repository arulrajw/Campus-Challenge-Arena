package com.campusarena.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "STUDENT_DASHBOARD_STATS")
public class StudentDashboardStats {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private int totalAvailableCompetitions;
    private int registeredCompetitions;
    private int activeCompetitions;
    private int challengesCompleted;
    private int totalPointsEarned;
    private int leaderboardPosition;

    @Transient
    private List<Submission> recentSubmissions = new ArrayList<>();

    @Transient
    private List<Competition> upcomingCompetitions = new ArrayList<>();

    public StudentDashboardStats() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public int getTotalAvailableCompetitions() {
        return totalAvailableCompetitions;
    }

    public void setTotalAvailableCompetitions(int totalAvailableCompetitions) {
        this.totalAvailableCompetitions = totalAvailableCompetitions;
    }

    public int getRegisteredCompetitions() {
        return registeredCompetitions;
    }

    public void setRegisteredCompetitions(int registeredCompetitions) {
        this.registeredCompetitions = registeredCompetitions;
    }

    public int getActiveCompetitions() {
        return activeCompetitions;
    }

    public void setActiveCompetitions(int activeCompetitions) {
        this.activeCompetitions = activeCompetitions;
    }

    public int getChallengesCompleted() {
        return challengesCompleted;
    }

    public void setChallengesCompleted(int challengesCompleted) {
        this.challengesCompleted = challengesCompleted;
    }

    public int getTotalPointsEarned() {
        return totalPointsEarned;
    }

    public void setTotalPointsEarned(int totalPointsEarned) {
        this.totalPointsEarned = totalPointsEarned;
    }

    public int getLeaderboardPosition() {
        return leaderboardPosition;
    }

    public void setLeaderboardPosition(int leaderboardPosition) {
        this.leaderboardPosition = leaderboardPosition;
    }

    public List<Submission> getRecentSubmissions() {
        return recentSubmissions;
    }

    public void setRecentSubmissions(List<Submission> recentSubmissions) {
        this.recentSubmissions = recentSubmissions != null ? recentSubmissions : new ArrayList<>();
    }

    public List<Competition> getUpcomingCompetitions() {
        return upcomingCompetitions;
    }

    public void setUpcomingCompetitions(List<Competition> upcomingCompetitions) {
        this.upcomingCompetitions = upcomingCompetitions != null ? upcomingCompetitions : new ArrayList<>();
    }
}
