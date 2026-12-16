package com.campusarena.model;

import jakarta.persistence.*;

@Entity
@Table(name = "CHALLENGE_OPTIONS")
public class ChallengeOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "option_id")
    private Integer optionId;

    @Column(name = "challenge_id", nullable = false)
    private Integer challengeId;

    @Column(name = "option_label", nullable = false, length = 10)
    private String optionLabel; // e.g. "A", "B", "C", "D"

    @Column(name = "option_text", nullable = false, length = 500)
    private String optionText;

    public ChallengeOption() {
    }

    public ChallengeOption(Integer optionId, Integer challengeId, String optionLabel, String optionText) {
        this.optionId = optionId;
        this.challengeId = challengeId;
        this.optionLabel = optionLabel;
        this.optionText = optionText;
    }

    public ChallengeOption(String optionLabel, String optionText) {
        this.optionLabel = optionLabel;
        this.optionText = optionText;
    }

    public Integer getOptionId() {
        return optionId;
    }

    public void setOptionId(Integer optionId) {
        this.optionId = optionId;
    }

    public Integer getChallengeId() {
        return challengeId;
    }

    public void setChallengeId(Integer challengeId) {
        this.challengeId = challengeId;
    }

    public String getOptionLabel() {
        return optionLabel;
    }

    public void setOptionLabel(String optionLabel) {
        this.optionLabel = optionLabel;
    }

    public String getOptionText() {
        return optionText;
    }

    public void setOptionText(String optionText) {
        this.optionText = optionText;
    }
}
