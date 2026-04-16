package com.example.ehr_app.controller;

import com.example.ehr_app.dto.AdminRegistrationRequest;
import com.example.ehr_app.dto.ClinicRegistrationRequest;
import com.example.ehr_app.dto.DoctorRegistrationRequest;
import com.example.ehr_app.dto.PatientRegistrationRequest;
import com.example.ehr_app.service.RegisterService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ehr-app/register")
public class RegisterController {
    @Autowired
    private RegisterService registerService;

    @PostMapping("/patient")
    public ResponseEntity<String> register(@RequestBody PatientRegistrationRequest pRQ) {
        if (!registerService.checkUser(pRQ.getEmail())) {
            try {
                registerService.registerPatient(pRQ);
                return ResponseEntity.status(HttpStatus.CREATED)
                        .body("Patient registered successfully");
            }
            catch (DataAccessException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(e.getMessage());
            }
        }
        return ResponseEntity.status(HttpStatus.CONFLICT).body("User with this email already exists");
    }

    @PostMapping("/admin")
    public ResponseEntity<String> register(@RequestBody AdminRegistrationRequest aRQ) {
        if (!registerService.checkUser(aRQ.getEmail())) {
            try {
                registerService.registerAdmin(aRQ);
                return ResponseEntity.status(HttpStatus.CREATED)
                        .body("Admin registered successfully");
            }
            catch (DataAccessException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(e.getMessage());
            }
        }
        return ResponseEntity.status(HttpStatus.CONFLICT).body("User with this email already exists");
    }

    @PostMapping("/doctor")
    public ResponseEntity<String> register(@RequestBody DoctorRegistrationRequest dRQ) {
        if (!registerService.checkUser(dRQ.getEmail())) {
            try {
                registerService.registerDoctor(dRQ);
                return ResponseEntity.status(HttpStatus.CREATED)
                        .body("Doctor registered successfully");
            }
            catch (DataAccessException e) {
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(e.getMessage());
            }
        }
        return ResponseEntity.status(HttpStatus.CONFLICT).body("User with this email already exists");
    }

    @PostMapping("/clinic")
    public ResponseEntity<String> register(@RequestBody ClinicRegistrationRequest cRR) {
        try {
            registerService.registerClinic(cRR);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Clinic added successfully");
        } catch (DataAccessException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        }
    }
}
