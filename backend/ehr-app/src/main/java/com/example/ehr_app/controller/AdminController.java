package com.example.ehr_app.controller;

import com.example.ehr_app.dto.DoctorClinicAssignmentRequest;
import com.example.ehr_app.service.DoctorClinicService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/ehr-app/admin")
public class AdminController {
    @Autowired
    private DoctorClinicService doctorClinicService;

    @PostMapping("/create/assignment")
    public ResponseEntity<?> doctorClinicAssignment(@RequestBody DoctorClinicAssignmentRequest doctorClinicAssignmentRequest) {
        try {
            boolean check = doctorClinicService.assignDoctorToClinic(doctorClinicAssignmentRequest);
            if (check) {
                return ResponseEntity.status(HttpStatus.CREATED).body("Doctor assigned to clinic successfully");
            }
            return ResponseEntity.ok("Status updated successfully");
        }
        catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error assigning doctor to clinic: " + e.getMessage());
        }
    }

    @DeleteMapping("/delete/assignment")
    public ResponseEntity<?> deleteDoctorClinicAssignment(@RequestBody DoctorClinicAssignmentRequest doctorClinicAssignmentRequest) {
        try {
            doctorClinicService.removeDoctorFromClinic(doctorClinicAssignmentRequest);
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error deleting clinic: " + e.getMessage());
        }
    }
}
