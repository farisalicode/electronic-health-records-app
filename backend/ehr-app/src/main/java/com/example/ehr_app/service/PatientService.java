package com.example.ehr_app.service;

import com.example.ehr_app.dto.PatientRegistrationRequest;
import com.example.ehr_app.dto.PatientRequestResponse;
import com.example.ehr_app.model.Patient;
import com.example.ehr_app.model.User;
import com.example.ehr_app.repo.PatientRepository;
import com.example.ehr_app.repo.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientService {
    @Autowired
    private PatientRepository patientRepository;
    @Autowired
    private UserRepository userRepository;

    public List<PatientRequestResponse> getAllPatients() {
        return patientRepository.findAll()
                .stream()
                .map(patient -> {
                    PatientRequestResponse pRR = new PatientRequestResponse();
                    pRR.setUserId(patient.getUserId());
                    pRR.setName(patient.getName());
                    pRR.setPhone(patient.getPhone());
                    pRR.setAddress(patient.getAddress());
                    pRR.setGender(patient.getGender());
                    pRR.setDateOfBirth(patient.getDateOfBirth());
                    pRR.setEmail(patient.getUser().getEmail());
                    return pRR;
                })
                .collect(Collectors.toList());
    }

    public PatientRequestResponse getPatientById(Long id) {
        return patientRepository.findById(id)
                .map(patient -> {
                    PatientRequestResponse pRR = new PatientRequestResponse();
                    pRR.setUserId(patient.getUserId());
                    pRR.setName(patient.getName());
                    pRR.setPhone(patient.getPhone());
                    pRR.setAddress(patient.getAddress());
                    pRR.setGender(patient.getGender());
                    pRR.setDateOfBirth(patient.getDateOfBirth());
                    pRR.setEmail(patient.getUser().getEmail());
                    return pRR;
                })
                .orElseThrow(() -> new EntityNotFoundException("Patient not found with id: " + id));
    }

    @Transactional
    public String updatePatient(Long id, PatientRegistrationRequest patientRegistrationRequest) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Patient not found with id: " + id));

        // Update patient fields
        patient.setName(patientRegistrationRequest.getName());
        patient.setPhone(patientRegistrationRequest.getPhone());
        patient.setAddress(patientRegistrationRequest.getAddress());
        patient.setGender(patientRegistrationRequest.getGender());
        try {
            LocalDate dob = LocalDate.parse(patientRegistrationRequest.getDob());
            patient.setDateOfBirth(dob);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid date of birth format. Expected format: yyyy-MM-dd.");
        }

        // Update user email if provided
        if (patientRegistrationRequest.getEmail() != null && !patientRegistrationRequest.getEmail().isEmpty()) {
            User user = patient.getUser();
            user.setEmail(patientRegistrationRequest.getEmail());
            userRepository.save(user);
        }

        return "Patient updated successfully";
    }

    @Transactional
    public void deletePatient(Long id) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Patient not found with id: " + id));

        User user = patient.getUser();

        // First delete the patient
        patientRepository.delete(patient);

        // Then delete the user
        userRepository.delete(user);
    }
}
