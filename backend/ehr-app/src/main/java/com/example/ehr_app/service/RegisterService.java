package com.example.ehr_app.service;

import com.example.ehr_app.dto.AdminRegistrationRequest;
import com.example.ehr_app.dto.ClinicRegistrationRequest;
import com.example.ehr_app.dto.DoctorRegistrationRequest;
import com.example.ehr_app.dto.PatientRegistrationRequest;
import com.example.ehr_app.model.*;
import com.example.ehr_app.repo.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataAccessException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;

@Service
public class RegisterService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PatientRepository patientRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private AdminRepository adminRepository;
    @Autowired
    private FacilityRepository facilityRepository;
    @Autowired
    private ClinicRepository clinicRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public boolean checkUser(String email) {
        return userRepository.existsByEmail(email);
    }

    @Transactional
    public void registerAdmin(AdminRegistrationRequest aRQ) {
        User newUser = new User();
        newUser.setEmail(aRQ.getEmail());
        newUser.setPasswordHash( passwordEncoder.encode(aRQ.getPassword()) );
        newUser.setRole(User.Role.ADMIN);
        Admin newAdmin = extractAdmin(aRQ, newUser);
        try {
            userRepository.save(newUser);
            adminRepository.save(newAdmin);
        } catch (DataAccessException e) {
            throw new RuntimeException("Failed to save user or admin to the database", e);
        }
    }

    private static Admin extractAdmin(AdminRegistrationRequest aRQ, User newUser) {
        Admin newAdmin = new Admin();
        newAdmin.setUser(newUser);
        newAdmin.setName(aRQ.getName());
        newAdmin.setPhone(aRQ.getPhone());
        return newAdmin;
    }

    @Transactional
    public void registerDoctor(DoctorRegistrationRequest dRQ) {
        User newUser = new User();
        newUser.setEmail(dRQ.getEmail());
        newUser.setPasswordHash( passwordEncoder.encode(dRQ.getPassword()) );
        newUser.setRole(User.Role.DOCTOR);
        Doctor newDoctor = extractDoctor(dRQ, newUser);
        try {
            userRepository.save(newUser);
            doctorRepository.save(newDoctor);
        } catch (DataAccessException e) {
            throw new RuntimeException("Failed to save user or doctor to the database", e);
        }
    }

    private static Doctor extractDoctor(DoctorRegistrationRequest dRQ, User newUser) {
        Doctor newDoctor = new Doctor();
        newDoctor.setUser(newUser);
        newDoctor.setName(dRQ.getName());
        newDoctor.setPhone(dRQ.getPhone());
        newDoctor.setSpecialization(dRQ.getSpecialization());
        newDoctor.setConsultationFee(new BigDecimal(dRQ.getConsultationFee()));
        newDoctor.setLicenseNumber(dRQ.getLicenseNumber());
        newDoctor.setExperienceYears(dRQ.getExperienceYears());
        return newDoctor;
    }

    @Transactional
    public void registerPatient(PatientRegistrationRequest pRQ) {
        User newUser = new User();
        newUser.setEmail(pRQ.getEmail());
        newUser.setPasswordHash( passwordEncoder.encode(pRQ.getPassword()) );
        newUser.setRole(User.Role.PATIENT);
        Patient newPatient = extractPatient(pRQ, newUser);
        try {
            userRepository.save(newUser);
            patientRepository.save(newPatient);
        } catch (DataAccessException e) {
            throw new RuntimeException("Failed to save user or patient to the database", e);
        }
    }

    private static Patient extractPatient(PatientRegistrationRequest pRQ, User newUser) {
        Patient newPatient = new Patient();
        newPatient.setUser(newUser);
        newPatient.setName(pRQ.getName());
        try {
            LocalDate dob = LocalDate.parse(pRQ.getDob());
            newPatient.setDateOfBirth(dob);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Invalid date of birth format. Expected format: yyyy-MM-dd.");
        }
        newPatient.setAddress(pRQ.getAddress());
        newPatient.setPhone(pRQ.getPhone());
        newPatient.setGender(pRQ.getGender());
        return newPatient;
    }

    @Transactional
    public void registerClinic(ClinicRegistrationRequest cRR) {
        Clinic newClinic = new Clinic();
        newClinic.setName(cRR.getName());
        newClinic.setAddress(cRR.getAddress());
        newClinic.setPhone(cRR.getPhone());
        // Fetch Facility (throws if not found)
        Facility facility = facilityRepository.findById(cRR.getFacilityId())
                .orElseThrow(() -> new EntityNotFoundException("Facility not found"));
        newClinic.setFacility(facility);
        // Fetch User (throws if not found)
        User admin = userRepository.findById(cRR.getUserId())
                .orElseThrow(() -> new EntityNotFoundException("User not found"));
        newClinic.setAdmin(admin);
        try {
            clinicRepository.save(newClinic);
        } catch (DataAccessException e) {
            throw new RuntimeException("Failed to register clinic: " + cRR.getName(), e);
        }
    }
}
