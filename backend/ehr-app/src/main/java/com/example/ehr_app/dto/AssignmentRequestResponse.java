package com.example.ehr_app.dto;

import com.example.ehr_app.model.DoctorClinicAssignment;

public class AssignmentRequestResponse {
    private Long id;
    private DoctorRequestResponse doctor;
    private ClinicRequestResponse clinic;
    private DoctorClinicAssignment.Status status;

    public AssignmentRequestResponse() {}

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public DoctorRequestResponse getDoctor() {
        return doctor;
    }

    public void setDoctor(DoctorRequestResponse doctor) {
        this.doctor = doctor;
    }

    public ClinicRequestResponse getClinic() {
        return clinic;
    }

    public void setClinic(ClinicRequestResponse clinic) {
        this.clinic = clinic;
    }

    public DoctorClinicAssignment.Status getStatus() {
        return status;
    }

    public void setStatus(DoctorClinicAssignment.Status status) {
        this.status = status;
    }
}
