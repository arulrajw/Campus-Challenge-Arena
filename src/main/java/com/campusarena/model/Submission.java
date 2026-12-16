package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "SUBMISSIONS")
public class Submission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "submission_id")
    private Integer submissionId;

    @Column(name = "challenge_id", nullable = false)
    private Integer challengeId;

    @Column(name = "student_id", nullable = false)
    private Integer studentId;

    @Column(name = "submitted_answer", nullable = false, columnDefinition = "TEXT")
    private String submittedAnswer;

    @Column(name = "submission_time")
    private LocalDateTime submissionTime;

    @Column(name = "score", nullable = false)
    private int score;

    @Column(name = "evaluation_status", nullable = false, length = 20)
    private String evaluationStatus; // PENDING, EVALUATED, REJECTED

    @Column(name = "evaluator_notes", length = 255)
    private String evaluatorNotes;

    // Joined fields (not directly in submissions table)
    @Transient
    private String studentName;

    @Transient
    private String studentEmail;

    @Transient
    private String challengeTitle;

    @Transient
    private Integer competitionId;

    @Transient
    private String competitionName;

    @Transient
    private int maxPoints;

    @Transient
    private String questionType;

    @Transient
    private String correctAnswer;

    public Submission() {
    }

    public Submission(Integer submissionId, Integer challengeId, Integer studentId, String submittedAnswer,
                      LocalDateTime submissionTime, int score, String evaluationStatus, String evaluatorNotes) {
        this.submissionId = submissionId;
        this.challengeId = challengeId;
        this.studentId = studentId;
        this.submittedAnswer = submittedAnswer;
        this.submissionTime = submissionTime;
        this.score = score;
        this.evaluationStatus = evaluationStatus;
        this.evaluatorNotes = evaluatorNotes;
    }

    public Integer getSubmissionId() {
        return submissionId;
    }

    public void setSubmissionId(Integer submissionId) {
        this.submissionId = submissionId;
    }

    public Integer getChallengeId() {
        return challengeId;
    }

    public void setChallengeId(Integer challengeId) {
        this.challengeId = challengeId;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public String getSubmittedAnswer() {
        return submittedAnswer;
    }

    public void setSubmittedAnswer(String submittedAnswer) {
        this.submittedAnswer = submittedAnswer;
    }

    public LocalDateTime getSubmissionTime() {
        return submissionTime;
    }

    public void setSubmissionTime(LocalDateTime submissionTime) {
        this.submissionTime = submissionTime;
    }

    public int getScore() {
        return score;
    }

    public void setScore(int score) {
        this.score = score;
    }

    public String getEvaluationStatus() {
        return evaluationStatus;
    }

    public void setEvaluationStatus(String evaluationStatus) {
        this.evaluationStatus = evaluationStatus;
    }

    public String getEvaluatorNotes() {
        return evaluatorNotes;
    }

    public void setEvaluatorNotes(String evaluatorNotes) {
        this.evaluatorNotes = evaluatorNotes;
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

    public String getChallengeTitle() {
        return challengeTitle;
    }

    public void setChallengeTitle(String challengeTitle) {
        this.challengeTitle = challengeTitle;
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

    public int getMaxPoints() {
        return maxPoints;
    }

    public void setMaxPoints(int maxPoints) {
        this.maxPoints = maxPoints;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public String getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }
}
