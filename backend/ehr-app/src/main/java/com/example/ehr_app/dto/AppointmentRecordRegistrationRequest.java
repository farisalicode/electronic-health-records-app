package com.example.ehr_app.dto;

public class AppointmentRecordRegistrationRequest {
    private Long appointmentId;
    private String doctorNotes;
    private String diagnosis;
    private String prescriptions;
    private String labRequests;
    
    // Getters and Setters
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
} 