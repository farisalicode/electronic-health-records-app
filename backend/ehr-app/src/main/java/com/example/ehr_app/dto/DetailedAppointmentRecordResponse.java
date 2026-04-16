package com.example.ehr_app.dto;

import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.model.AppointmentRecord;
import java.time.LocalDateTime;

public class DetailedAppointmentRecordResponse {
    private Long id;
    private Long appointmentId;
    private String doctorNotes;
    private String diagnosis;
    private String prescriptions;
    private String labRequests;
    private LocalDateTime createdAt;
    
    // Patient info
    private Long patientId;
    private String patientName;
    
    // Doctor info
    private Long doctorId;
    private String doctorName;

    // Appointment info
    private LocalDateTime appointmentTime;
    private String status;
    
    public DetailedAppointmentRecordResponse() {}
    
    public DetailedAppointmentRecordResponse(AppointmentRecord record) {
        if (record == null) {
            throw new IllegalArgumentException("AppointmentRecord cannot be null");
        }
        
        this.id = record.getId();
        this.doctorNotes = record.getDoctorNotes() != null ? record.getDoctorNotes() : "";
        this.diagnosis = record.getDiagnosis() != null ? record.getDiagnosis() : "";
        this.prescriptions = record.getPrescriptions() != null ? record.getPrescriptions() : "";
        this.labRequests = record.getLabRequests() != null ? record.getLabRequests() : "";
        this.createdAt = record.getCreatedAt();
        
        Appointment appointment = record.getAppointment();
        if (appointment == null) {
            // Handle null appointment - set defaults
            this.appointmentId = 0L;
            this.patientId = 0L;
            this.patientName = "Unknown Patient";
            this.doctorId = 0L;
            this.doctorName = "Unknown Doctor";
            this.appointmentTime = null;
            this.status = "UNKNOWN";
            return;
        }
        
        this.appointmentId = appointment.getId();
        this.appointmentTime = appointment.getAppointmentTime();
        this.status = appointment.getStatus().toString();
        
        // Handle patient info
        if (appointment.getPatient() != null) {
            this.patientId = appointment.getPatient().getUserId();
            this.patientName = appointment.getPatient().getName() != null ? 
                appointment.getPatient().getName() : "Unknown Patient";
        } else {
            this.patientId = 0L;
            this.patientName = "Unknown Patient";
        }
        
        // Handle doctor info
        if (appointment.getDoctor() != null) {
            this.doctorId = appointment.getDoctor().getUserId();
            this.doctorName = appointment.getDoctor().getName() != null ? 
                appointment.getDoctor().getName() : "Unknown Doctor";
        } else {
            this.doctorId = 0L;
            this.doctorName = "Unknown Doctor";
        }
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
    
    public Long getPatientId() {
        return patientId;
    }
    
    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }
    
    public String getPatientName() {
        return patientName;
    }
    
    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }
    
    public Long getDoctorId() {
        return doctorId;
    }
    
    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }
    
    public String getDoctorName() {
        return doctorName;
    }
    
    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public LocalDateTime getAppointmentTime() {
        return appointmentTime;
    }
    
    public void setAppointmentTime(LocalDateTime appointmentTime) {
        this.appointmentTime = appointmentTime;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
} 