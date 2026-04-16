package com.example.ehr_app.controller;

import com.example.ehr_app.dto.AppointmentRegistrationRequest;
import com.example.ehr_app.dto.AppointmentRequestResponse;
import com.example.ehr_app.dto.StatusChangeRequest;
import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.service.AppointmentService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/ehr-app/appointment")
public class AppointmentController {
    @Autowired
    private AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<List<AppointmentRequestResponse>> getAllAppointments() {
        List<AppointmentRequestResponse> appointments = appointmentService.getAllAppointments();
        if (appointments.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(appointments);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentById(@PathVariable Long id) {
        try {
            AppointmentRequestResponse appointment = appointmentService.getAppointmentById(id);
            return ResponseEntity.ok(appointment);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving appointment: " + e.getMessage());
        }
    }

    @GetMapping("/clinic/{clinicId}")
    public ResponseEntity<?> getAppointmentsByClinicId(@PathVariable Long clinicId) {
        try {
            List<AppointmentRequestResponse> appointments = appointmentService.getAppointmentsByClinicId(clinicId);
            if (appointments.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(appointments);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<?> getAppointmentsByDoctorId(@PathVariable Long doctorId) {
        try {
            List<AppointmentRequestResponse> appointments = appointmentService.getAppointmentsByDoctorId(doctorId);
            if (appointments.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(appointments);
        }
        catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<?> getAppointmentsByPatientId(@PathVariable Long patientId) {
        try {
            List<AppointmentRequestResponse> appointments = appointmentService.getAppointmentsByPatientId(patientId);
            if (appointments.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(appointments);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping("/create")
    public ResponseEntity<?> createAppointment(@RequestBody AppointmentRegistrationRequest request) {
        try {
            AppointmentRequestResponse response = appointmentService.createAppointment(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateAppointmentStatus(
            @PathVariable Long id,
            @RequestBody StatusChangeRequest sCR) {
        
        //String status = status.get("status");
        Appointment.Status newStatus = sCR.getStatus();
        if (newStatus == null) {
            return ResponseEntity.badRequest().build();
        }

        try {
            //Appointment.Status newStatus = Appointment.Status.valueOf(status.toUpperCase());
            appointmentService.updateAppointmentStatus(id, newStatus);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }
} 