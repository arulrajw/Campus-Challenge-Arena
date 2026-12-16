package com.campusarena.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "ADMIN_DASHBOARD_STATS")
public class AdminDashboardStats {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private int totalStudents;
    private int totalCompetitions;
    private int upcomingCompetitions;
    private int activeCompetitions;
    private int completedCompetitions;
    private int totalRegistrations;
    private int pendingEvaluations;
    private int totalSubmissions;

    private int totalChallenges;
    private int publishedChallenges;
    private int draftChallenges;

    @Transient
    private List<CompetitionRegistration> recentRegistrations = new ArrayList<>();

    @Transient
    private List<Submission> recentSubmissions = new ArrayList<>();

    @Transient
    private List<Competition> competitionSummaries = new ArrayList<>();

    @Transient
    private List<Competition> recentCompetitions = new ArrayList<>();

    @Transient
    private List<Challenge> recentChallenges = new ArrayList<>();

    public AdminDashboardStats() {
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public int getTotalStudents() {
        return totalStudents;
    }

    public void setTotalStudents(int totalStudents) {
        this.totalStudents = totalStudents;
    }

    public int getTotalCompetitions() {
        return totalCompetitions;
    }

    public void setTotalCompetitions(int totalCompetitions) {
        this.totalCompetitions = totalCompetitions;
    }

    public int getUpcomingCompetitions() {
        return upcomingCompetitions;
    }

    public void setUpcomingCompetitions(int upcomingCompetitions) {
        this.upcomingCompetitions = upcomingCompetitions;
    }

    public int getActiveCompetitions() {
        return activeCompetitions;
    }

    public void setActiveCompetitions(int activeCompetitions) {
        this.activeCompetitions = activeCompetitions;
    }

    public int getCompletedCompetitions() {
        return completedCompetitions;
    }

    public void setCompletedCompetitions(int completedCompetitions) {
        this.completedCompetitions = completedCompetitions;
    }

    public int getTotalRegistrations() {
        return totalRegistrations;
    }

    public void setTotalRegistrations(int totalRegistrations) {
        this.totalRegistrations = totalRegistrations;
    }

    public int getPendingEvaluations() {
        return pendingEvaluations;
    }

    public void setPendingEvaluations(int pendingEvaluations) {
        this.pendingEvaluations = pendingEvaluations;
    }

    public int getTotalSubmissions() {
        return totalSubmissions;
    }

    public void setTotalSubmissions(int totalSubmissions) {
        this.totalSubmissions = totalSubmissions;
    }

    public int getTotalChallenges() {
        return totalChallenges;
    }

    public void setTotalChallenges(int totalChallenges) {
        this.totalChallenges = totalChallenges;
    }

    public int getPublishedChallenges() {
        return publishedChallenges;
    }

    public void setPublishedChallenges(int publishedChallenges) {
        this.publishedChallenges = publishedChallenges;
    }

    public int getDraftChallenges() {
        return draftChallenges;
    }

    public void setDraftChallenges(int draftChallenges) {
        this.draftChallenges = draftChallenges;
    }

    public List<CompetitionRegistration> getRecentRegistrations() {
        return recentRegistrations;
    }

    public void setRecentRegistrations(List<CompetitionRegistration> recentRegistrations) {
        this.recentRegistrations = recentRegistrations;
    }

    public List<Submission> getRecentSubmissions() {
        return recentSubmissions;
    }

    public void setRecentSubmissions(List<Submission> recentSubmissions) {
        this.recentSubmissions = recentSubmissions;
    }

    public List<Competition> getCompetitionSummaries() {
        return competitionSummaries;
    }

    public void setCompetitionSummaries(List<Competition> competitionSummaries) {
        this.competitionSummaries = competitionSummaries;
    }

    public List<Competition> getRecentCompetitions() {
        return recentCompetitions;
    }

    public void setRecentCompetitions(List<Competition> recentCompetitions) {
        this.recentCompetitions = recentCompetitions;
    }

    public List<Challenge> getRecentChallenges() {
        return recentChallenges;
    }

    public void setRecentChallenges(List<Challenge> recentChallenges) {
        this.recentChallenges = recentChallenges;
    }
}
