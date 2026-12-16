package com.campusarena.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "COMPETITION_REGISTRATIONS")
public class CompetitionRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "registration_id")
    private Integer registrationId;

    @Column(name = "competition_id", nullable = false)
    private Integer competitionId;

    @Column(name = "student_id", nullable = false)
    private Integer studentId;

    @Column(name = "registration_time")
    private LocalDateTime registrationTime;

    @Column(name = "participation_status", nullable = false, length = 20)
    private String participationStatus; // REGISTERED, PARTICIPATING, COMPLETED

    // Joined fields (not directly in competition_registrations table)
    @Transient
    private String studentName;

    @Transient
    private String studentEmail;

    @Transient
    private String competitionName;

    @Transient
    private String department;

    @Transient
    private int yearOfStudy;

    public CompetitionRegistration() {
    }

    public CompetitionRegistration(Integer registrationId, Integer competitionId, Integer studentId,
                                   LocalDateTime registrationTime, String participationStatus) {
        this.registrationId = registrationId;
        this.competitionId = competitionId;
        this.studentId = studentId;
        this.registrationTime = registrationTime;
        this.participationStatus = participationStatus;
    }

    public Integer getRegistrationId() {
        return registrationId;
    }

    public void setRegistrationId(Integer registrationId) {
        this.registrationId = registrationId;
    }

    public Integer getCompetitionId() {
        return competitionId;
    }

    public void setCompetitionId(Integer competitionId) {
        this.competitionId = competitionId;
    }

    public Integer getStudentId() {
        return studentId;
    }

    public void setStudentId(Integer studentId) {
        this.studentId = studentId;
    }

    public LocalDateTime getRegistrationTime() {
        return registrationTime;
    }

    public void setRegistrationTime(LocalDateTime registrationTime) {
        this.registrationTime = registrationTime;
    }

    public String getParticipationStatus() {
        return participationStatus;
    }

    public void setParticipationStatus(String participationStatus) {
        this.participationStatus = participationStatus;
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

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public int getYearOfStudy() {
        return yearOfStudy;
    }

    public void setYearOfStudy(int yearOfStudy) {
        this.yearOfStudy = yearOfStudy;
    }
}
