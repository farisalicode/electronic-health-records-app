package com.example.ehr_app.service;

import com.example.ehr_app.dto.DoctorRegistrationRequest;
import com.example.ehr_app.dto.DoctorRequestResponse;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.model.User;
import com.example.ehr_app.repo.DoctorRepository;
import com.example.ehr_app.repo.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorService {
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private UserRepository userRepository;

    public List<DoctorRequestResponse> getAllDoctors() {
        return doctorRepository.findAll()
                .stream()
                .map(doctor -> {
                    DoctorRequestResponse dRR = new DoctorRequestResponse();
                    dRR.setUserId(doctor.getUserId());
                    dRR.setName(doctor.getName());
                    dRR.setPhone(doctor.getPhone());
                    dRR.setSpecialization(doctor.getSpecialization());
                    dRR.setConsultation_fee(doctor.getConsultationFee());
                    dRR.setExperience_years(doctor.getExperienceYears());
                    return dRR;
                })
                .collect(Collectors.toList());
    }

    public DoctorRequestResponse getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .map(doctor -> {
                    DoctorRequestResponse dRR = new DoctorRequestResponse();
                    dRR.setUserId(doctor.getUserId());
                    dRR.setName(doctor.getName());
                    dRR.setPhone(doctor.getPhone());
                    dRR.setSpecialization(doctor.getSpecialization());
                    dRR.setConsultation_fee(doctor.getConsultationFee());
                    dRR.setExperience_years(doctor.getExperienceYears());
                    return dRR;
                })
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + id));
    }

    public List<DoctorRequestResponse> getDoctorsBySpecialty(String specialty) {
        return doctorRepository.findBySpecializationIgnoreCase(specialty).stream()
                .map(doctor -> {
                    DoctorRequestResponse dRR = new DoctorRequestResponse();
                    dRR.setUserId(doctor.getUserId());
                    dRR.setName(doctor.getName());
                    dRR.setPhone(doctor.getPhone());
                    dRR.setSpecialization(doctor.getSpecialization());
                    dRR.setConsultation_fee(doctor.getConsultationFee());
                    dRR.setExperience_years(doctor.getExperienceYears());
                    return dRR;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public String updateDoctor(Long id, DoctorRegistrationRequest doctorRegistrationRequest) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + id));

        // Update doctor fields
        doctor.setName(doctorRegistrationRequest.getName());
        doctor.setSpecialization(doctorRegistrationRequest.getSpecialization());
        doctor.setConsultationFee(new BigDecimal(doctorRegistrationRequest.getConsultationFee()));
        doctor.setPhone(doctorRegistrationRequest.getPhone());
        doctor.setExperienceYears(doctorRegistrationRequest.getExperienceYears());
        doctor.setLicenseNumber(doctorRegistrationRequest.getLicenseNumber());

        // Update user email if provided
        if (doctorRegistrationRequest.getEmail() != null && !doctorRegistrationRequest.getEmail().isEmpty()) {
            User user = doctor.getUser();
            user.setEmail(doctorRegistrationRequest.getEmail());
            userRepository.save(user);
        }

        return "Doctor updated successfully";
    }

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found with id: " + id));

        User user = doctor.getUser();

        // First delete the doctor
        doctorRepository.delete(doctor);

        // Then delete the user
        userRepository.delete(user);
    }
}
