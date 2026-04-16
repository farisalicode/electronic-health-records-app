package com.example.ehr_app.service;

import com.example.ehr_app.dto.ClinicRegistrationRequest;
import com.example.ehr_app.dto.ClinicRequestResponse;
import com.example.ehr_app.model.Clinic;
import com.example.ehr_app.model.Facility;
import com.example.ehr_app.repo.ClinicRepository;
import com.example.ehr_app.repo.FacilityRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ClinicService {
    @Autowired
    private ClinicRepository clinicRepository;
    @Autowired
    private FacilityRepository facilityRepository;

    public List<ClinicRequestResponse> getAllClinics() {
        return clinicRepository.findAll()
                .stream()
                .map(clinic -> {
                    ClinicRequestResponse cRR = new ClinicRequestResponse();
                    cRR.setId(clinic.getId());
                    cRR.setName(clinic.getName());
                    cRR.setPhone(clinic.getPhone());
                    cRR.setAddress(clinic.getAddress());
                    cRR.setFacilityId(clinic.getFacility().getId());
                    return cRR;
                })
                .collect(Collectors.toList());
    }

    public ClinicRequestResponse getClinicById(Long id) {
        return clinicRepository.findById(id)
                .map(clinic -> {
                    ClinicRequestResponse cRR = new ClinicRequestResponse();
                    cRR.setId(clinic.getId());
                    cRR.setName(clinic.getName());
                    cRR.setPhone(clinic.getPhone());
                    cRR.setAddress(clinic.getAddress());
                    cRR.setFacilityId(clinic.getFacility().getId());
                    return cRR;
                })
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found with id: " + id));
    }

    public List<ClinicRequestResponse> getClinicsByFacility(Long facilityId) {
        return clinicRepository.findByFacilityId(facilityId)
                .stream()
                .map(clinic -> {
                    ClinicRequestResponse cRR = new ClinicRequestResponse();
                    cRR.setId(clinic.getId());
                    cRR.setName(clinic.getName());
                    cRR.setPhone(clinic.getPhone());
                    cRR.setAddress(clinic.getAddress());
                    cRR.setFacilityId(clinic.getFacility().getId());
                    return cRR;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public String updateClinic(Long id, ClinicRegistrationRequest clinicRegistrationRequest) {
        Clinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found with id: " + id));

        clinic.setName(clinicRegistrationRequest.getName());
        clinic.setAddress(clinicRegistrationRequest.getAddress());
        clinic.setPhone(clinicRegistrationRequest.getPhone());

        // Update facility if changed
        if (clinicRegistrationRequest.getFacilityId() != null &&
                (clinic.getFacility() == null || !clinic.getFacility().getId().equals(clinicRegistrationRequest.getFacilityId()))) {
            Facility facility = facilityRepository.findById(clinicRegistrationRequest.getFacilityId())
                    .orElseThrow(() -> new EntityNotFoundException("Facility not found with id: " + clinicRegistrationRequest.getFacilityId()));
            clinic.setFacility(facility);
        }

        clinicRepository.save(clinic);

        return "Clinic updated successfully";
    }

    @Transactional
    public void deleteClinic(Long id) {
        Clinic clinic = clinicRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found with id: " + id));

        // Delete the clinic
        clinicRepository.delete(clinic);
    }
}
