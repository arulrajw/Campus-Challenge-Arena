package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "CHALLENGES")
public class Challenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "challenge_id")
    private Integer challengeId;

    @Column(name = "competition_id", nullable = false)
    private Integer competitionId;

    @Column(name = "challenge_title", nullable = false, length = 150)
    private String challengeTitle;

    @Column(name = "short_description", columnDefinition = "TEXT")
    private String shortDescription;

    @Column(name = "question_description", nullable = false, columnDefinition = "TEXT")
    private String questionDescription;

    @Column(name = "category", length = 50)
    private String category = "Algorithms";

    @Column(name = "difficulty", length = 20)
    private String difficulty = "Medium"; // Easy, Medium, Hard

    @Column(name = "points", nullable = false)
    private int points = 20;

    @Column(name = "negative_marking")
    private Double negativeMarking = 0.0;

    @Column(name = "correct_answer", columnDefinition = "TEXT")
    private String correctAnswer;

    @Column(name = "question_type", nullable = false, length = 30)
    private String questionType = "MCQ"; // MCQ, CODING, SUBJECTIVE

    @Column(name = "supported_languages", length = 200)
    private String supportedLanguages = "JavaScript, Python, Java, C++";

    @Column(name = "input_format", columnDefinition = "TEXT")
    private String inputFormat;

    @Column(name = "output_format", columnDefinition = "TEXT")
    private String outputFormat;

    @Column(name = "constraints", columnDefinition = "TEXT")
    private String constraints;

    @Column(name = "sample_input", columnDefinition = "TEXT")
    private String sampleInput;

    @Column(name = "sample_output", columnDefinition = "TEXT")
    private String sampleOutput;

    @Column(name = "explanation", columnDefinition = "TEXT")
    private String explanation;

    @Column(name = "time_limit_seconds")
    private Double timeLimitSeconds = 2.0;

    @Column(name = "memory_limit_mb")
    private Integer memoryLimitMb = 256;

    @Column(name = "publication_status", length = 20)
    private String publicationStatus = "PUBLISHED"; // PUBLISHED, DRAFT

    @Column(name = "starter_code", columnDefinition = "TEXT")
    private String starterCode;

    @Column(name = "test_cases", columnDefinition = "TEXT")
    private String testCases;

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Helper / joined fields (not stored directly in challenges table)
    @Transient
    private String competitionName;

    @Transient
    private List<ChallengeOption> options = new ArrayList<>();

    @Transient
    private Submission lastSubmission;

    public Challenge() {
    }

    public Challenge(Integer challengeId, Integer competitionId, String challengeTitle,
                     String questionDescription, int points, String correctAnswer,
                     String questionType, LocalDateTime createdAt) {
        this.challengeId = challengeId;
        this.competitionId = competitionId;
        this.challengeTitle = challengeTitle;
        this.questionDescription = questionDescription;
        this.points = points;
        this.correctAnswer = correctAnswer;
        this.questionType = questionType != null ? questionType : "MCQ";
        this.createdAt = createdAt;
        this.updatedAt = createdAt;
    }

    @PrePersist
    public void onPrePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
        if (publicationStatus == null) publicationStatus = "PUBLISHED";
        if (difficulty == null) difficulty = "Medium";
        if (questionType == null) questionType = "MCQ";
        if (points <= 0) points = "CODING".equalsIgnoreCase(questionType) ? 100 : 20;
    }

    @PreUpdate
    public void onPreUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Integer getChallengeId() {
        return challengeId;
    }

    public void setChallengeId(Integer challengeId) {
        this.challengeId = challengeId;
    }

    public Integer getCompetitionId() {
        return competitionId;
    }

    public void setCompetitionId(Integer competitionId) {
        this.competitionId = competitionId;
    }

    public String getChallengeTitle() {
        return challengeTitle;
    }

    public void setChallengeTitle(String challengeTitle) {
        this.challengeTitle = challengeTitle;
    }

    public String getShortDescription() {
        return shortDescription != null ? shortDescription : (questionDescription != null && questionDescription.length() > 100 ? questionDescription.substring(0, 97) + "..." : questionDescription);
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public String getQuestionDescription() {
        return questionDescription;
    }

    public void setQuestionDescription(String questionDescription) {
        this.questionDescription = questionDescription;
    }

    public String getCategory() {
        return category != null ? category : "Algorithms";
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getDifficulty() {
        return difficulty != null ? difficulty : "Medium";
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public int getPoints() {
        return points;
    }

    public void setPoints(int points) {
        this.points = points;
    }

    public Double getNegativeMarking() {
        return negativeMarking != null ? negativeMarking : 0.0;
    }

    public void setNegativeMarking(Double negativeMarking) {
        this.negativeMarking = negativeMarking;
    }

    public String getCorrectAnswer() {
        return correctAnswer;
    }

    public void setCorrectAnswer(String correctAnswer) {
        this.correctAnswer = correctAnswer;
    }

    public String getQuestionType() {
        return questionType;
    }

    public void setQuestionType(String questionType) {
        this.questionType = questionType;
    }

    public String getSupportedLanguages() {
        return supportedLanguages != null ? supportedLanguages : "JavaScript, Python, Java, C++";
    }

    public void setSupportedLanguages(String supportedLanguages) {
        this.supportedLanguages = supportedLanguages;
    }

    public String getInputFormat() {
        return inputFormat;
    }

    public void setInputFormat(String inputFormat) {
        this.inputFormat = inputFormat;
    }

    public String getOutputFormat() {
        return outputFormat;
    }

    public void setOutputFormat(String outputFormat) {
        this.outputFormat = outputFormat;
    }

    public String getConstraints() {
        return constraints;
    }

    public void setConstraints(String constraints) {
        this.constraints = constraints;
    }

    public String getSampleInput() {
        return sampleInput;
    }

    public void setSampleInput(String sampleInput) {
        this.sampleInput = sampleInput;
    }

    public String getSampleOutput() {
        return sampleOutput;
    }

    public void setSampleOutput(String sampleOutput) {
        this.sampleOutput = sampleOutput;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public Double getTimeLimitSeconds() {
        return timeLimitSeconds != null ? timeLimitSeconds : 2.0;
    }

    public void setTimeLimitSeconds(Double timeLimitSeconds) {
        this.timeLimitSeconds = timeLimitSeconds;
    }

    public Integer getMemoryLimitMb() {
        return memoryLimitMb != null ? memoryLimitMb : 256;
    }

    public void setMemoryLimitMb(Integer memoryLimitMb) {
        this.memoryLimitMb = memoryLimitMb;
    }

    public String getPublicationStatus() {
        return publicationStatus != null ? publicationStatus : "PUBLISHED";
    }

    public void setPublicationStatus(String publicationStatus) {
        this.publicationStatus = publicationStatus;
    }

    public String getStarterCode() {
        return starterCode;
    }

    public void setStarterCode(String starterCode) {
        this.starterCode = starterCode;
    }

    public String getTestCases() {
        return testCases;
    }

    public void setTestCases(String testCases) {
        this.testCases = testCases;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalDateTime startTime) {
        this.startTime = startTime;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public String getCompetitionName() {
        return competitionName;
    }

    public void setCompetitionName(String competitionName) {
        this.competitionName = competitionName;
    }

    public List<ChallengeOption> getOptions() {
        return options;
    }

    public void setOptions(List<ChallengeOption> options) {
        this.options = options;
    }

    public Submission getLastSubmission() {
        return lastSubmission;
    }

    public void setLastSubmission(Submission lastSubmission) {
        this.lastSubmission = lastSubmission;
    }
}
