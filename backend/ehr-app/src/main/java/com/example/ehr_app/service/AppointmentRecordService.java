package com.example.ehr_app.service;

import com.example.ehr_app.dto.AppointmentRecordRegistrationRequest;
import com.example.ehr_app.dto.AppointmentRecordRequestResponse;
import com.example.ehr_app.dto.DetailedAppointmentRecordResponse;
import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.model.AppointmentRecord;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.repo.AppointmentRecordRepository;
import com.example.ehr_app.repo.AppointmentRepository;
import com.example.ehr_app.repo.DoctorRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentRecordService {
    @Autowired
    private AppointmentRecordRepository appointmentRecordRepository;
    @Autowired
    private AppointmentRepository appointmentRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    
    public List<AppointmentRecordRequestResponse> getAllAppointmentRecords() {
        return appointmentRecordRepository.findAll().stream()
                .map(AppointmentRecordRequestResponse::new)
                .collect(Collectors.toList());
    }
    
    public AppointmentRecordRequestResponse getAppointmentRecordById(Long id) {
        AppointmentRecord record = appointmentRecordRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Appointment record not found with id: " + id));
        return new AppointmentRecordRequestResponse(record);
    }
    
    public DetailedAppointmentRecordResponse getDetailedAppointmentRecordById(Long id) {
        AppointmentRecord record = appointmentRecordRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Appointment record not found with id: " + id));
        
        // Skip validation for invalid records
        if (record.getAppointment() == null) {
            throw new EntityNotFoundException("Appointment record has no associated appointment");
        }
        
        return new DetailedAppointmentRecordResponse(record);
    }
    
    public AppointmentRecordRequestResponse getAppointmentRecordByAppointmentId(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found with id: " + appointmentId));
        
        AppointmentRecord record = appointmentRecordRepository.findByAppointment(appointment)
                .orElseThrow(() -> new EntityNotFoundException("No record found for appointment with id: " + appointmentId));
        
        return new AppointmentRecordRequestResponse(record);
    }
    
    public List<AppointmentRecordRequestResponse> getAppointmentRecordsByDoctorId(Long doctorId) {
        // Verify doctor exists
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + doctorId));

        return appointmentRecordRepository.findByDoctorId(doctorId).stream()
                .map(AppointmentRecordRequestResponse::new)
                .collect(Collectors.toList());
    }
    
    public List<DetailedAppointmentRecordResponse> getDetailedAppointmentRecordsByDoctorId(Long doctorId) {
        // Verify doctor exists
        Doctor doctor = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + doctorId));
            
        // Get appointment records where the appointment's doctor ID matches
        List<AppointmentRecord> records = appointmentRecordRepository.findByDoctorId(doctorId);
        
        // Manually create detailed responses with all required information
        List<DetailedAppointmentRecordResponse> detailedRecords = new ArrayList<>();
        
        for (AppointmentRecord record : records) {
            // Skip invalid records
            if (record.getAppointment() == null) {
                continue;
            }
            
            DetailedAppointmentRecordResponse detailedResponse = new DetailedAppointmentRecordResponse(record);
            detailedRecords.add(detailedResponse);
        }
        
        return detailedRecords;
    }
    
    @Transactional
    public AppointmentRecordRequestResponse createAppointmentRecord(AppointmentRecordRegistrationRequest request) {
        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found with id: " + request.getAppointmentId()));
        
        // Check if record already exists for this appointment
        appointmentRecordRepository.findByAppointment(appointment).ifPresent(record -> {
            throw new IllegalStateException("A record already exists for this appointment. Use update instead.");
        });
        
        AppointmentRecord record = new AppointmentRecord();
        record.setAppointment(appointment);
        record.setDoctorNotes(request.getDoctorNotes());
        record.setDiagnosis(request.getDiagnosis());
        record.setPrescriptions(request.getPrescriptions());
        record.setLabRequests(request.getLabRequests());
        record.setCreatedAt(LocalDateTime.now());
        
        appointmentRecordRepository.save(record);
        return new AppointmentRecordRequestResponse(record);
    }
    
    @Transactional
    public AppointmentRecordRequestResponse updateAppointmentRecord(Long id, AppointmentRecordRegistrationRequest request) {
        AppointmentRecord record = appointmentRecordRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Appointment record not found with id: " + id));
        
        // Only update the appointment if it's changed
        if (!record.getAppointment().getId().equals(request.getAppointmentId())) {
            Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                    .orElseThrow(() -> new EntityNotFoundException("Appointment not found with id: " + request.getAppointmentId()));
            record.setAppointment(appointment);
        }
        
        record.setDoctorNotes(request.getDoctorNotes());
        record.setDiagnosis(request.getDiagnosis());
        record.setPrescriptions(request.getPrescriptions());
        record.setLabRequests(request.getLabRequests());
        
        appointmentRecordRepository.save(record);
        return new AppointmentRecordRequestResponse(record);
    }
    
    @Transactional
    public void deleteAppointmentRecord(Long id) {
        if (!appointmentRecordRepository.existsById(id)) {
            throw new EntityNotFoundException("Appointment record not found with id: " + id);
        }
        appointmentRecordRepository.deleteById(id);
    }
} 