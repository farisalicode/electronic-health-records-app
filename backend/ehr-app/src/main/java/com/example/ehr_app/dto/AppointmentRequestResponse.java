package com.example.ehr_app.dto;

import com.example.ehr_app.model.Appointment;
import java.time.LocalDateTime;

public class AppointmentRequestResponse {
    private Long id;
    private Long patientId;
    private String patientName;
    private Long doctorId;
    private String doctorName;
    private Long clinicId;
    private String clinicName;
    private LocalDateTime appointmentTime;
    private LocalDateTime endTime;
    private String status;
    private LocalDateTime createdAt;
    
    public AppointmentRequestResponse() {}
    
    public AppointmentRequestResponse(Appointment appointment) {
        this.id = appointment.getId();
        
        if (appointment.getPatient() != null) {
            this.patientId = appointment.getPatient().getUserId();
            this.patientName = appointment.getPatient().getName();
        }
        
        if (appointment.getDoctor() != null) {
            this.doctorId = appointment.getDoctor().getUserId();
            this.doctorName = appointment.getDoctor().getName();
        }
        
        if (appointment.getClinic() != null) {
            this.clinicId = appointment.getClinic().getId();
            this.clinicName = appointment.getClinic().getName();
        }
        
        this.appointmentTime = appointment.getAppointmentTime();
        this.endTime = appointment.getEndTime();
        this.status = appointment.getStatus().toString();
        this.createdAt = appointment.getCreatedAt();
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
    
    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    
    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    
    public Long getClinicId() { return clinicId; }
    public void setClinicId(Long clinicId) { this.clinicId = clinicId; }
    
    public String getClinicName() { return clinicName; }
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }
    
    public LocalDateTime getAppointmentTime() { return appointmentTime; }
    public void setAppointmentTime(LocalDateTime appointmentTime) { this.appointmentTime = appointmentTime; }
    
    public LocalDateTime getEndTime() { return endTime; }
    public void setEndTime(LocalDateTime endTime) { this.endTime = endTime; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
} 