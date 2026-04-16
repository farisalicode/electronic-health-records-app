package com.example.ehr_app.dto;

import com.example.ehr_app.model.AppointmentRecord;
import java.time.LocalDateTime;

public class AppointmentRecordRequestResponse {
    private Long id;
    private Long appointmentId;
    private String doctorNotes;
    private String diagnosis;
    private String prescriptions;
    private String labRequests;
    private LocalDateTime createdAt;
    
    public AppointmentRecordRequestResponse() {}
    
    public AppointmentRecordRequestResponse(AppointmentRecord record) {
        this.id = record.getId();
        
        if (record.getAppointment() != null) {
            this.appointmentId = record.getAppointment().getId();
        }
        
        this.doctorNotes = record.getDoctorNotes();
        this.diagnosis = record.getDiagnosis();
        this.prescriptions = record.getPrescriptions();
        this.labRequests = record.getLabRequests();
        this.createdAt = record.getCreatedAt();
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public Long getAppointmentId() {
        return appointmentId;
    }
    
    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }
    
    public String getDoctorNotes() {
        return doctorNotes;
    }
    
    public void setDoctorNotes(String doctorNotes) {
        this.doctorNotes = doctorNotes;
    }
    
    public String getDiagnosis() {
        return diagnosis;
    }
    
    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }
    
    public String getPrescriptions() {
        return prescriptions;
    }
    
    public void setPrescriptions(String prescriptions) {
        this.prescriptions = prescriptions;
    }
    
    public String getLabRequests() {
        return labRequests;
    }
    
    public void setLabRequests(String labRequests) {
        this.labRequests = labRequests;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
} 