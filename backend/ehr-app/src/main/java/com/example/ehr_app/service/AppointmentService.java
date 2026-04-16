package com.example.ehr_app.service;

import com.example.ehr_app.dto.AppointmentRegistrationRequest;
import com.example.ehr_app.dto.AppointmentRequestResponse;
import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.model.Clinic;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.model.Patient;
import com.example.ehr_app.repo.AppointmentRepository;
import com.example.ehr_app.repo.ClinicRepository;
import com.example.ehr_app.repo.DoctorRepository;
import com.example.ehr_app.repo.PatientRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AppointmentService {
    @Autowired
    private AppointmentRepository appointmentRepository;
    @Autowired
    private PatientRepository patientRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private ClinicRepository clinicRepository;

    public List<AppointmentRequestResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream()
                .map(AppointmentRequestResponse::new)
                .collect(Collectors.toList());
    }

    public AppointmentRequestResponse getAppointmentById(Long id) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found with id: " + id));
        return new AppointmentRequestResponse(appointment);
    }

    public List<AppointmentRequestResponse> getAppointmentsByClinicId(Long clinicId) {
        Clinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found with id: " + clinicId));
        return appointmentRepository.findByClinic(clinic).stream()
                .map(AppointmentRequestResponse::new)
                .collect(Collectors.toList());
    }

    public List<AppointmentRequestResponse> getAppointmentsByDoctorId(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + doctorId));
        return appointmentRepository.findByDoctor(doctor).stream()
                .map(AppointmentRequestResponse::new)
                .collect(Collectors.toList());
    }

    public List<AppointmentRequestResponse> getAppointmentsByPatientId(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new EntityNotFoundException("Patient not found with id: " + patientId));
        return appointmentRepository.findByPatient(patient).stream()
                .map(AppointmentRequestResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public AppointmentRequestResponse createAppointment(AppointmentRegistrationRequest request) {
        // Get entities from repositories
        Patient patient = patientRepository.findById(request.getPatientId())
                .orElseThrow(() -> new EntityNotFoundException("Patient not found"));
        
        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        
        Clinic clinic = clinicRepository.findById(request.getClinicId())
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found"));

        // Get appointment time and end time from request
        LocalDateTime appointmentTime = request.getAppointmentTime();
        LocalDateTime endTime = request.getEndTime();

        // Check for overlapping appointments
        checkForOverlappingAppointments(doctor.getUserId(), clinic.getId(), appointmentTime, endTime);

        // Create and save the appointment
        Appointment appointment = new Appointment();
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setClinic(clinic);
        appointment.setAppointmentTime(appointmentTime);
        appointment.setEndTime(endTime);
        appointment.setStatus(request.getStatus());
        appointment.setCreatedAt(LocalDateTime.now());

        appointmentRepository.save(appointment);
        return new AppointmentRequestResponse(appointment);
    }

    @Transactional
    public void updateAppointmentStatus(Long id, Appointment.Status status) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Appointment not found with id: " + id));
        
        appointment.setStatus(status);
        appointmentRepository.save(appointment);
    }

    private void checkForOverlappingAppointments(Long doctorId, Long clinicId, LocalDateTime startTime, LocalDateTime endTime) {
        // Check for doctor's overlapping appointments
        List<Appointment> doctorOverlappingAppointments = appointmentRepository
                .findOverlappingAppointmentsForDoctor(doctorId, startTime, endTime);
        
        if (!doctorOverlappingAppointments.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The doctor already has an appointment during this time slot"
            );
        }

        // Check for clinic's overlapping appointments
        List<Appointment> clinicOverlappingAppointments = appointmentRepository
                .findOverlappingAppointmentsForClinic(clinicId, startTime, endTime);
        
        if (!clinicOverlappingAppointments.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The clinic already has an appointment scheduled during this time slot"
            );
        }
        
        // Check for nearby appointments in different facilities with less than 30 minutes travel time
        LocalDateTime thirtyMinutesBefore = startTime.minus(30, ChronoUnit.MINUTES);
        List<Appointment> nearbyAppointments = appointmentRepository
                .findNearbyAppointmentsInDifferentFacility(doctorId, clinicId, thirtyMinutesBefore, startTime);
        
        if (!nearbyAppointments.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "The doctor has an appointment in a different facility ending less than 30 minutes before this appointment. There is not enough travel time between locations."
            );
        }
    }
} 