package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "COMPETITIONS")
public class Competition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "competition_id")
    private Integer competitionId;

    @Column(name = "competition_name", nullable = false, length = 150)
    private String competitionName;

    @Column(name = "competition_type", nullable = false, length = 50)
    private String competitionType;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "short_description", columnDefinition = "TEXT")
    private String shortDescription;

    @Column(name = "detailed_description", columnDefinition = "TEXT")
    private String detailedDescription;

    @Column(name = "banner_url", length = 500)
    private String bannerUrl;

    @Column(name = "start_time", nullable = false)
    private LocalDateTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalDateTime endTime;

    @Column(name = "registration_start_time")
    private LocalDateTime registrationStartTime;

    @Column(name = "registration_end_time")
    private LocalDateTime registrationEndTime;

    @Column(name = "duration_minutes")
    private Integer durationMinutes = 60; // Allotted time in minutes

    @Column(name = "max_participants", nullable = false)
    private int maxParticipants;

    @Column(name = "team_size_limit")
    private Integer teamSizeLimit = 1;

    @Column(name = "eligibility_criteria", columnDefinition = "TEXT")
    private String eligibilityCriteria;

    @Column(name = "rules_and_guidelines", columnDefinition = "TEXT")
    private String rulesAndGuidelines;

    @Column(name = "organizer_department", length = 150)
    private String organizerDepartment;

    @Column(name = "competition_status", nullable = false, length = 20)
    private String competitionStatus = "ACTIVE"; // DRAFT, UPCOMING, LIVE, COMPLETED, CANCELLED

    @Column(name = "publication_status", length = 20)
    private String publicationStatus = "PUBLISHED"; // PUBLISHED, DRAFT, ARCHIVED

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "negative_marking")
    private Double negativeMarking = 0.0;

    @Column(name = "total_marks")
    private Integer totalMarks = 100;

    @Column(name = "instructions", columnDefinition = "TEXT")
    private String instructions;

    @Column(name = "max_attempts")
    private Integer maxAttempts = 1;

    @Column(name = "show_results_immediately")
    private Boolean showResultsImmediately = true;

    // Derived / helper properties (not stored in table directly)
    @Transient
    private int participantCount;

    @Transient
    private boolean registered;

    @Transient
    private java.util.List<Challenge> questions = new java.util.ArrayList<>();

    public Competition() {
    }

    public Competition(Integer competitionId, String competitionName, String competitionType,
                       String description, LocalDateTime startTime, LocalDateTime endTime,
                       int maxParticipants, String competitionStatus, LocalDateTime createdAt) {
        this.competitionId = competitionId;
        this.competitionName = competitionName;
        this.competitionType = competitionType;
        this.description = description;
        this.startTime = startTime;
        this.endTime = endTime;
        this.durationMinutes = 60;
        this.maxParticipants = maxParticipants;
        this.competitionStatus = competitionStatus;
        this.createdAt = createdAt;
        this.updatedAt = createdAt;
    }

    @PrePersist
    public void onPrePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (updatedAt == null) updatedAt = LocalDateTime.now();
        if (publicationStatus == null) publicationStatus = "PUBLISHED";
        if (teamSizeLimit == null) teamSizeLimit = 1;
        if (durationMinutes == null || durationMinutes <= 0) durationMinutes = 60;
    }

    @PreUpdate
    public void onPreUpdate() {
        updatedAt = LocalDateTime.now();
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

    public String getCompetitionType() {
        return competitionType;
    }

    public void setCompetitionType(String competitionType) {
        this.competitionType = competitionType;
    }

    public String getDescription() {
        return description != null ? description : shortDescription;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getShortDescription() {
        return shortDescription != null ? shortDescription : description;
    }

    public void setShortDescription(String shortDescription) {
        this.shortDescription = shortDescription;
    }

    public String getDetailedDescription() {
        return detailedDescription != null ? detailedDescription : (rulesAndGuidelines != null ? rulesAndGuidelines : instructions);
    }

    public void setDetailedDescription(String detailedDescription) {
        this.detailedDescription = detailedDescription;
    }

    public String getBannerUrl() {
        return bannerUrl;
    }

    public void setBannerUrl(String bannerUrl) {
        this.bannerUrl = bannerUrl;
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

    public LocalDateTime getRegistrationStartTime() {
        return registrationStartTime;
    }

    public void setRegistrationStartTime(LocalDateTime registrationStartTime) {
        this.registrationStartTime = registrationStartTime;
    }

    public LocalDateTime getRegistrationEndTime() {
        return registrationEndTime;
    }

    public void setRegistrationEndTime(LocalDateTime registrationEndTime) {
        this.registrationEndTime = registrationEndTime;
    }

    public int getMaxParticipants() {
        return maxParticipants;
    }

    public void setMaxParticipants(int maxParticipants) {
        this.maxParticipants = maxParticipants;
    }

    public Integer getTeamSizeLimit() {
        return teamSizeLimit != null ? teamSizeLimit : 1;
    }

    public void setTeamSizeLimit(Integer teamSizeLimit) {
        this.teamSizeLimit = teamSizeLimit;
    }

    public String getEligibilityCriteria() {
        return eligibilityCriteria;
    }

    public void setEligibilityCriteria(String eligibilityCriteria) {
        this.eligibilityCriteria = eligibilityCriteria;
    }

    public String getRulesAndGuidelines() {
        return rulesAndGuidelines != null ? rulesAndGuidelines : instructions;
    }

    public void setRulesAndGuidelines(String rulesAndGuidelines) {
        this.rulesAndGuidelines = rulesAndGuidelines;
    }

    public String getOrganizerDepartment() {
        return organizerDepartment;
    }

    public void setOrganizerDepartment(String organizerDepartment) {
        this.organizerDepartment = organizerDepartment;
    }

    public String getCompetitionStatus() {
        return competitionStatus;
    }

    public void setCompetitionStatus(String competitionStatus) {
        this.competitionStatus = competitionStatus;
    }

    public String getPublicationStatus() {
        return publicationStatus != null ? publicationStatus : "PUBLISHED";
    }

    public void setPublicationStatus(String publicationStatus) {
        this.publicationStatus = publicationStatus;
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

    public int getParticipantCount() {
        return participantCount;
    }

    public void setParticipantCount(int participantCount) {
        this.participantCount = participantCount;
    }

    public boolean isRegistered() {
        return registered;
    }

    public void setRegistered(boolean registered) {
        this.registered = registered;
    }

    public Integer getDurationMinutes() {
        return durationMinutes != null ? durationMinutes : 60;
    }

    public void setDurationMinutes(Integer durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public java.util.List<Challenge> getQuestions() {
        return questions;
    }

    public void setQuestions(java.util.List<Challenge> questions) {
        this.questions = questions;
    }

    public Double getNegativeMarking() {
        return negativeMarking != null ? negativeMarking : 0.0;
    }

    public void setNegativeMarking(Double negativeMarking) {
        this.negativeMarking = negativeMarking;
    }

    public Integer getTotalMarks() {
        return totalMarks != null ? totalMarks : 100;
    }

    public void setTotalMarks(Integer totalMarks) {
        this.totalMarks = totalMarks;
    }

    public String getInstructions() {
        return instructions != null ? instructions : rulesAndGuidelines;
    }

    public void setInstructions(String instructions) {
        this.instructions = instructions;
    }

    public Integer getMaxAttempts() {
        return maxAttempts != null ? maxAttempts : 1;
    }

    public void setMaxAttempts(Integer maxAttempts) {
        this.maxAttempts = maxAttempts;
    }

    public Boolean getShowResultsImmediately() {
        return showResultsImmediately != null ? showResultsImmediately : true;
    }

    public void setShowResultsImmediately(Boolean showResultsImmediately) {
        this.showResultsImmediately = showResultsImmediately;
    }
}
