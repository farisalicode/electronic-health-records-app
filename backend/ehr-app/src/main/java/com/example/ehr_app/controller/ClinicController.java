package com.example.ehr_app.controller;

import com.example.ehr_app.dto.ClinicRegistrationRequest;
import com.example.ehr_app.dto.ClinicRequestResponse;
import com.example.ehr_app.service.ClinicService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ehr-app/clinics")
public class ClinicController {
    @Autowired
    private ClinicService clinicService;

    @GetMapping
    public ResponseEntity<List<ClinicRequestResponse>> getClinics() {
        List<ClinicRequestResponse> clinics = clinicService.getAllClinics();
        if (clinics.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(clinics); // returns 200 OK with the clinic list
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getClinicById(@PathVariable Long id) {
        try {
            ClinicRequestResponse cRR = clinicService.getClinicById(id);
            return ResponseEntity.ok(cRR);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving clinic: " + e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateClinic(@PathVariable Long id, @RequestBody ClinicRegistrationRequest clinicRegistrationRequest) {
        try {
            String message = clinicService.updateClinic(id, clinicRegistrationRequest);
            return ResponseEntity.ok(message);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error updating clinic: " + e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteClinic(@PathVariable Long id) {
        try {
            clinicService.deleteClinic(id);
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting clinic: " + e.getMessage());
        }
    }

    @GetMapping("/facility/{facilityId}")
    public ResponseEntity<List<ClinicRequestResponse>> getClinicsByFacility(@PathVariable Long facilityId) {
        List<ClinicRequestResponse> clinics = clinicService.getClinicsByFacility(facilityId);
        if (clinics.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(clinics); // returns 200 OK with the clinic list
    }
}
