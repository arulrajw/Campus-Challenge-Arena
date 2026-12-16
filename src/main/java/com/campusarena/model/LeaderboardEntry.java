package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "LEADERBOARD_ENTRIES")
public class LeaderboardEntry {

    @Column(name = "ranking")
    private int rank;

    @Id
    @Column(name = "student_id")
    private int studentId;

    @Column(name = "student_name", length = 100)
    private String studentName;

    @Column(name = "department", length = 100)
    private String department;

    @Column(name = "total_score")
    private int totalScore;

    @Column(name = "challenges_solved")
    private int challengesSolved;

    @Column(name = "last_submission_time")
    private LocalDateTime lastSubmissionTime;

    @Column(name = "competition_id")
    private Integer competitionId;

    @Column(name = "competition_name", length = 150)
    private String competitionName;

    public LeaderboardEntry() {
    }

    public LeaderboardEntry(int rank, int studentId, String studentName, String department,
                            int totalScore, int challengesSolved, LocalDateTime lastSubmissionTime) {
        this.rank = rank;
        this.studentId = studentId;
        this.studentName = studentName;
        this.department = department;
        this.totalScore = totalScore;
        this.challengesSolved = challengesSolved;
        this.lastSubmissionTime = lastSubmissionTime;
    }

    public int getRank() {
        return rank;
    }

    public void setRank(int rank) {
        this.rank = rank;
    }

    public int getStudentId() {
        return studentId;
    }

    public void setStudentId(int studentId) {
        this.studentId = studentId;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public int getTotalScore() {
        return totalScore;
    }

    public void setTotalScore(int totalScore) {
        this.totalScore = totalScore;
    }

    public int getChallengesSolved() {
        return challengesSolved;
    }

    public void setChallengesSolved(int challengesSolved) {
        this.challengesSolved = challengesSolved;
    }

    public LocalDateTime getLastSubmissionTime() {
        return lastSubmissionTime;
    }

    public void setLastSubmissionTime(LocalDateTime lastSubmissionTime) {
        this.lastSubmissionTime = lastSubmissionTime;
    }

    public Integer getCompetitionId() {
        return competitionId;
    }

    public void setCompetitionId(Integer competitionId) {
        this.competitionId = competitionId;
    }

    public String getCompetitionName() {
        return competitionName;
    }

    public void setCompetitionName(String competitionName) {
        this.competitionName = competitionName;
    }
}
