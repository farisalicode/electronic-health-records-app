package com.example.ehr_app.dto;

import java.math.BigDecimal;

public class DoctorRequestResponse {
    private Long userId;
    private String name;
    private String specialization;
    private String phone;
    private BigDecimal consultation_fee;
    private Integer experience_years;

    public DoctorRequestResponse() {}

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public BigDecimal getConsultation_fee() {
        return consultation_fee;
    }

    public void setConsultation_fee(BigDecimal consultation_fee) {
        this.consultation_fee = consultation_fee;
    }

    public Integer getExperience_years() {
        return experience_years;
    }

    public void setExperience_years(Integer experience_years) {
        this.experience_years = experience_years;
    }
}
