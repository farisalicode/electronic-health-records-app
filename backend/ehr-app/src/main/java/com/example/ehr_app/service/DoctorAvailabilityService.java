package com.example.ehr_app.service;

import com.example.ehr_app.model.Clinic;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.model.DoctorAvailability;
import com.example.ehr_app.repo.ClinicRepository;
import com.example.ehr_app.repo.DoctorAvailabilityRepository;
import com.example.ehr_app.repo.DoctorRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class DoctorAvailabilityService {
    @Autowired
    private DoctorAvailabilityRepository availabilityRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private ClinicRepository clinicRepository;

    public List<DoctorAvailability> getDoctorAvailabilities(Long doctorId, Long clinicId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        Clinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found"));

        return availabilityRepository.findByDoctorAndClinic(doctor, clinic);
    }
    
    public List<DoctorAvailability> getAvailabilitiesByDoctor(Long doctorId) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        
        return availabilityRepository.findByDoctor(doctor);
    }
    
    public List<DoctorAvailability> getAvailabilitiesByClinic(Long clinicId) {
        Clinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found"));
        
        return availabilityRepository.findByClinic(clinic);
    }

    @Transactional
    public DoctorAvailability addAvailability(Long doctorId, Long clinicId, LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime.isAfter(endTime) || startTime.isEqual(endTime)) {
            throw new IllegalArgumentException("Start time must be before end time");
        }

        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        Clinic clinic = clinicRepository.findById(clinicId)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found"));

        // First check for overlapping availabilities across ALL clinics
        List<DoctorAvailability> overlappingAcrossClinics = availabilityRepository
                .findOverlappingAvailabilitiesAcrossClinics(doctor, startTime, endTime);
        
        // Filter out availabilities from the current clinic for specific handling
        List<DoctorAvailability> overlappingInOtherClinics = overlappingAcrossClinics.stream()
                .filter(avail -> !avail.getClinic().getId().equals(clinic.getId()))
                .toList();
        
        // If there are overlapping availabilities in other clinics, throw an exception
        if (!overlappingInOtherClinics.isEmpty()) {
            Clinic conflictClinic = overlappingInOtherClinics.get(0).getClinic();
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                "Doctor already has an availability during this time in " + conflictClinic.getName() + 
                ". A doctor cannot be available in multiple clinics at the same time."
            );
        }

        // Now handle overlapping availabilities in the current clinic
        List<DoctorAvailability> overlappingInCurrentClinic = overlappingAcrossClinics.stream()
                .filter(avail -> avail.getClinic().getId().equals(clinic.getId()))
                .toList();
        
        if (!overlappingInCurrentClinic.isEmpty()) {
            // Check for mergeable availabilities in the current clinic
            List<DoctorAvailability> mergeable = availabilityRepository.findMergeableAvailabilities(
                    doctor, clinic, startTime, endTime);
            
            if (!mergeable.isEmpty()) {
                // Can merge with mergeable availabilities
                return mergeAvailabilities(doctor, clinic, startTime, endTime, mergeable);
            } else {
                // Real overlap that cannot be merged
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "New availability overlaps with existing availability"
                );
            }
        }

        // No overlap, create a new availability
        DoctorAvailability availability = new DoctorAvailability();
        availability.setDoctor(doctor);
        availability.setClinic(clinic);
        availability.setStartTime(startTime);
        availability.setEndTime(endTime);

        return availabilityRepository.save(availability);
    }

    private DoctorAvailability mergeAvailabilities(Doctor doctor, Clinic clinic, 
                                                 LocalDateTime startTime, LocalDateTime endTime,
                                                 List<DoctorAvailability> mergeableAvailabilities) {
        // Find the earliest start time and latest end time among all the mergeable availabilities
        LocalDateTime earliestStart = startTime;
        LocalDateTime latestEnd = endTime;

        for (DoctorAvailability mergeable : mergeableAvailabilities) {
            if (mergeable.getStartTime().isBefore(earliestStart)) {
                earliestStart = mergeable.getStartTime();
            }
            if (mergeable.getEndTime().isAfter(latestEnd)) {
                latestEnd = mergeable.getEndTime();
            }
            // Delete the existing mergeable availability since we're going to merge it
            availabilityRepository.delete(mergeable);
        }

        // Create the merged availability
        DoctorAvailability mergedAvailability = new DoctorAvailability();
        mergedAvailability.setDoctor(doctor);
        mergedAvailability.setClinic(clinic);
        mergedAvailability.setStartTime(earliestStart);
        mergedAvailability.setEndTime(latestEnd);

        return availabilityRepository.save(mergedAvailability);
    }

    public void deleteAvailability(Long availabilityId) {
        if (!availabilityRepository.existsById(availabilityId)) {
            throw new EntityNotFoundException("Availability not found");
        }
        availabilityRepository.deleteById(availabilityId);
    }
} 