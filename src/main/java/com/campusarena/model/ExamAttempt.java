package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "EXAM_ATTEMPTS")
public class ExamAttempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "attempt_id")
    private Integer attemptId;

    @Column(name = "student_id", nullable = false)
    private Integer studentId;

    @Column(name = "competition_id", nullable = false)
    private Integer competitionId;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "deadline", nullable = false)
    private LocalDateTime deadline;

    @Column(name = "submitted_time")
    private LocalDateTime submittedTime;

    @Column(name = "status", nullable = false, length = 30)
    private String status; // IN_PROGRESS, SUBMITTED, EXPIRED

    @Column(name = "score")
    private Double score = 0.0;

    @Column(name = "max_score")
    private Integer maxScore = 100;

    @Column(name = "correct_count")
    private Integer correctCount = 0;

    @Column(name = "incorrect_count")
    private Integer incorrectCount = 0;

    @Column(name = "unanswered_count")
    private Integer unansweredCount = 0;

    @Column(name = "time_taken_seconds")
    private Integer timeTakenSeconds = 0;

    @Column(name = "violations_count")
    private Integer violationsCount = 0;

    @Column(name = "answers_json", columnDefinition = "LONGTEXT")
    private String answersJson = "{}";

    @Column(name = "violation_logs_json", columnDefinition = "TEXT")
    private String violationLogsJson = "[]";

    // Transient fields for easy presentation
    @Transient
    private String studentName;

    @Transient
    private String studentEmail;

    @Transient
    private String competitionName;

    @Transient
    private Integer durationMinutes;

    public ExamAttempt() {
    }

    public ExamAttempt(Integer studentId, Integer competitionId, LocalDateTime startTime, LocalDateTime deadline, String status) {
        this.studentId = studentId;
        this.competitionId = competitionId;
        this.startTime = startTime;
        this.deadline = deadline;
        this.status = status;
        this.score = 0.0;
        this.violationsCount = 0;
        this.answersJson = "{}";
        this.violationLogsJson = "[]";
    }

    public Integer getAttemptId() {
        return attemptId;
    }

    public void setAttemptId(Integer attemptId) {
        this.attemptId = attemptId;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public Integer getCompetitionId() {
        return competitionId;
    }

    public void setCompetitionId(Integer competitionId) {
        this.competitionId = competitionId;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDateTime deadline) {
        this.deadline = deadline;
    }

    public LocalDateTime getSubmittedTime() {
        return submittedTime;
    }

    public void setSubmittedTime(LocalDateTime submittedTime) {
        this.submittedTime = submittedTime;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getScore() {
        return score != null ? score : 0.0;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public Integer getMaxScore() {
        return maxScore != null ? maxScore : 100;
    }

    public void setMaxScore(Integer maxScore) {
        this.maxScore = maxScore;
    }

    public Integer getCorrectCount() {
        return correctCount != null ? correctCount : 0;
    }

    public void setCorrectCount(Integer correctCount) {
        this.correctCount = correctCount;
    }

    public Integer getIncorrectCount() {
        return incorrectCount != null ? incorrectCount : 0;
    }

    public void setIncorrectCount(Integer incorrectCount) {
        this.incorrectCount = incorrectCount;
    }

    public Integer getUnansweredCount() {
        return unansweredCount != null ? unansweredCount : 0;
    }

    public void setUnansweredCount(Integer unansweredCount) {
        this.unansweredCount = unansweredCount;
    }

    public Integer getTimeTakenSeconds() {
        return timeTakenSeconds != null ? timeTakenSeconds : 0;
    }

    public void setTimeTakenSeconds(Integer timeTakenSeconds) {
        this.timeTakenSeconds = timeTakenSeconds;
    }

    public Integer getViolationsCount() {
        return violationsCount != null ? violationsCount : 0;
    }

    public void setViolationsCount(Integer violationsCount) {
        this.violationsCount = violationsCount;
    }

    public String getAnswersJson() {
        return answersJson != null ? answersJson : "{}";
    }

    public void setAnswersJson(String answersJson) {
        this.answersJson = answersJson;
    }

    public String getViolationLogsJson() {
        return violationLogsJson != null ? violationLogsJson : "[]";
    }

    public void setViolationLogsJson(String violationLogsJson) {
        this.violationLogsJson = violationLogsJson;
    }

    public String getStudentName() {
        return studentName;
    }

    public void setStudentName(String studentName) {
        this.studentName = studentName;
    }

    public String getStudentEmail() {
        return studentEmail;
    }

    public void setStudentEmail(String studentEmail) {
        this.studentEmail = studentEmail;
    }

    public String getCompetitionName() {
        return competitionName;
    }

    public void setCompetitionName(String competitionName) {
        this.competitionName = competitionName;
    }

    public Integer getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }
}
