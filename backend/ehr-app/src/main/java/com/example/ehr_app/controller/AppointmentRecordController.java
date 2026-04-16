package com.example.ehr_app.controller;

import com.example.ehr_app.dto.AppointmentRecordRegistrationRequest;
import com.example.ehr_app.dto.AppointmentRecordRequestResponse;
import com.example.ehr_app.dto.DetailedAppointmentRecordResponse;
import com.example.ehr_app.service.AppointmentRecordService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ehr-app/appointment-record")
public class AppointmentRecordController {
    @Autowired
    private AppointmentRecordService appointmentRecordService;
    
    @GetMapping
    public ResponseEntity<List<AppointmentRecordRequestResponse>> getAllAppointmentRecords() {
        List<AppointmentRecordRequestResponse> records = appointmentRecordService.getAllAppointmentRecords();
        if (records.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(records);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getAppointmentRecordById(@PathVariable Long id) {
        try {
            AppointmentRecordRequestResponse record = appointmentRecordService.getAppointmentRecordById(id);
            return ResponseEntity.ok(record);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving appointment record: " + e.getMessage());
        }
    }
    
    @GetMapping("/detailed/{id}")
    public ResponseEntity<?> getDetailedAppointmentRecordById(@PathVariable Long id) {
        try {
            DetailedAppointmentRecordResponse record = appointmentRecordService.getDetailedAppointmentRecordById(id);
            return ResponseEntity.ok(record);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving detailed appointment record: " + e.getMessage());
        }
    }
    
    @GetMapping("/appointment/{appointmentId}")
    public ResponseEntity<?> getAppointmentRecordByAppointmentId(@PathVariable Long appointmentId) {
        try {
            AppointmentRecordRequestResponse record = appointmentRecordService.getAppointmentRecordByAppointmentId(appointmentId);
            return ResponseEntity.ok(record);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving appointment record: " + e.getMessage());
        }
    }
    
    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<?> getAppointmentRecordsByDoctorId(@PathVariable Long doctorId) {
        try {
            List<AppointmentRecordRequestResponse> records = appointmentRecordService.getAppointmentRecordsByDoctorId(doctorId);
            if (records.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(records);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving appointment records: " + e.getMessage());
        }
    }
    
    @GetMapping("/detailed/doctor/{doctorId}")
    public ResponseEntity<?> getDetailedAppointmentRecordsByDoctorId(@PathVariable Long doctorId) {
        try {
            List<DetailedAppointmentRecordResponse> records = appointmentRecordService.getDetailedAppointmentRecordsByDoctorId(doctorId);
            if (records.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            return ResponseEntity.ok(records);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
        catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving detailed appointment records: " + e.getMessage());
        }
    }
    
    @PostMapping("/create")
    public ResponseEntity<?> createAppointmentRecord(@RequestBody AppointmentRecordRegistrationRequest request) {
        try {
            AppointmentRecordRequestResponse response = appointmentRecordService.createAppointmentRecord(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error creating appointment record: " + e.getMessage());
        }
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<?> updateAppointmentRecord(
            @PathVariable Long id,
            @RequestBody AppointmentRecordRegistrationRequest request) {
        try {
            AppointmentRecordRequestResponse response = appointmentRecordService.updateAppointmentRecord(id, request);
            return ResponseEntity.ok(response);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating appointment record: " + e.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointmentRecord(@PathVariable Long id) {
        try {
            appointmentRecordService.deleteAppointmentRecord(id);
            return ResponseEntity.ok().build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting appointment record: " + e.getMessage());
        }
    }
} 