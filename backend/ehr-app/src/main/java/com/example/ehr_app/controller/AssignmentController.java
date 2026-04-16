package com.example.ehr_app.controller;

import com.example.ehr_app.dto.AssignmentRequestResponse;
import com.example.ehr_app.model.DoctorClinicAssignment;
import com.example.ehr_app.service.AssignmentService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/ehr-app/assignments")
public class AssignmentController {
    @Autowired
    private AssignmentService assignmentService;

    @GetMapping
    public ResponseEntity<List<AssignmentRequestResponse>> getAssignments() {
        List<AssignmentRequestResponse> assignments = assignmentService.getAllAssignments();
        if (assignments.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(assignments); // returns 200 OK with the assignment list
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getAssignmentById(@PathVariable Long id) {
        try {
            AssignmentRequestResponse assignment = assignmentService.getAssignmentById(id);
            return ResponseEntity.ok(assignment); // returns 200 OK with the assignment
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving assignment: " + e.getMessage());
        }
    }

    @GetMapping("/doctor/{userId}")
    public ResponseEntity<?> getAssignmentsByDoctorId(
            @PathVariable Long userId,
            @RequestParam(required = false) String status) {
        try {
            List<AssignmentRequestResponse> assignments;
            
            if (status != null && !status.isEmpty()) {
                try {
                    DoctorClinicAssignment.Status statusEnum = DoctorClinicAssignment.Status.valueOf(status.toUpperCase());
                    assignments = assignmentService.getAssignmentsByDoctorIdAndStatus(userId, statusEnum);
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("Invalid status value. Allowed values are: ACTIVE, INACTIVE");
                }
            } else {
                assignments = assignmentService.getAssignmentsByDoctorId(userId);
            }
            
            if (assignments.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("No assignments found for doctor with ID: " + userId);
            }
            
            return ResponseEntity.ok(assignments);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error retrieving assignments: " + e.getMessage());
        }
    }
}
