package com.example.ehr_app.controller;

import com.example.ehr_app.dto.DoctorAvailabilityRequestResponse;
import com.example.ehr_app.model.DoctorAvailability;
import com.example.ehr_app.service.DoctorAvailabilityService;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/ehr-app/availability")
public class DoctorAvailabilityController {
    @Autowired
    private DoctorAvailabilityService availabilityService;

    @GetMapping("/{doctorId}/{clinicId}")
    public ResponseEntity<?> getDoctorAvailabilities(@PathVariable Long doctorId, @PathVariable Long clinicId) {
        try {
            List<DoctorAvailability> availabilities = availabilityService.getDoctorAvailabilities(doctorId, clinicId);
            
            List<DoctorAvailabilityRequestResponse> responseList = availabilities.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(responseList);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error retrieving availabilities: " + e.getMessage());
        }
    }
    
    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<?> getAvailabilitiesByDoctor(@PathVariable Long doctorId) {
        try {
            List<DoctorAvailability> availabilities = availabilityService.getAvailabilitiesByDoctor(doctorId);
            
            List<DoctorAvailabilityRequestResponse> responseList = availabilities.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(responseList);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error retrieving availabilities: " + e.getMessage());
        }
    }
    
    @GetMapping("/clinic/{clinicId}")
    public ResponseEntity<?> getAvailabilitiesByClinic(@PathVariable Long clinicId) {
        try {
            List<DoctorAvailability> availabilities = availabilityService.getAvailabilitiesByClinic(clinicId);
            
            List<DoctorAvailabilityRequestResponse> responseList = availabilities.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
            
            return ResponseEntity.ok(responseList);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error retrieving availabilities: " + e.getMessage());
        }
    }

    @PostMapping("/add")
    public ResponseEntity<?> addAvailability(@RequestBody DoctorAvailabilityRequestResponse request) {
        try {
            DoctorAvailability availability = availabilityService.addAvailability(
                request.getDoctorId(),
                request.getClinicId(),
                request.getStartTime(),
                request.getEndTime()
            );
            
            return ResponseEntity.status(HttpStatus.CREATED).body(convertToDto(availability));
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
        catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error adding availability: " + e.getMessage());
        }
    }

    @DeleteMapping("/{availabilityId}")
    public ResponseEntity<?> deleteAvailability(@PathVariable Long availabilityId) {
        try {
            availabilityService.deleteAvailability(availabilityId);
            return ResponseEntity.status(HttpStatus.NO_CONTENT).build();
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Error deleting availability: " + e.getMessage());
        }
    }

    private DoctorAvailabilityRequestResponse convertToDto(DoctorAvailability availability) {
        DoctorAvailabilityRequestResponse dto = new DoctorAvailabilityRequestResponse();
        dto.setId(availability.getId());
        dto.setDoctorId(availability.getDoctor().getUserId());
        dto.setDoctorName(availability.getDoctor().getName());
        dto.setClinicId(availability.getClinic().getId());
        dto.setClinicName(availability.getClinic().getName());
        dto.setStartTime(availability.getStartTime());
        dto.setEndTime(availability.getEndTime());
        return dto;
    }
} 