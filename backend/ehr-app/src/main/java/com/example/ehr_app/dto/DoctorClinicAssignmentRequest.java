package com.example.ehr_app.dto;

import com.example.ehr_app.model.DoctorClinicAssignment;

public class DoctorClinicAssignmentRequest {
    private Long doctorId;
    private Long clinicId;
    private DoctorClinicAssignment.Status status;

    public DoctorClinicAssignmentRequest() {}

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getClinicId() {
        return clinicId;
    }

    public void setClinicId(Long clinicId) {
        this.clinicId = clinicId;
    }

    public DoctorClinicAssignment.Status getStatus() {
        return status;
    }

    public void setStatus(DoctorClinicAssignment.Status status) {
        this.status = status;
    }
}
