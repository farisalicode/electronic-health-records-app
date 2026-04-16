package com.example.ehr_app.service;

import com.example.ehr_app.dto.LoginResponse;
import com.example.ehr_app.model.User;
import com.example.ehr_app.repo.AdminRepository;
import com.example.ehr_app.repo.DoctorRepository;
import com.example.ehr_app.repo.PatientRepository;
import com.example.ehr_app.repo.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private PatientRepository patientRepository;
    @Autowired
    private DoctorRepository doctorRepository;
    @Autowired
    private AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public LoginResponse authenticateUser(String email, String rawPassword) {
        Optional<User> userOptional = Optional.ofNullable(userRepository.findByEmail(email));

        if (userOptional.isPresent()) {
            User user = userOptional.get();
            if (passwordEncoder.matches(rawPassword, user.getPasswordHash())) { // Compare hashed password
                LoginResponse loginResponse = new LoginResponse();
                loginResponse.setId(user.getId());
                if (user.getRole() == User.Role.PATIENT) {
                    loginResponse.setName(patientRepository.findById(user.getId()).get().getName());
                }
                else if (user.getRole() == User.Role.DOCTOR) {
                    loginResponse.setName(doctorRepository.findById(user.getId()).get().getName());
                }
                else {
                    loginResponse.setName(adminRepository.findById(user.getId()).get().getName());
                }
                loginResponse.setEmail(user.getEmail());
                loginResponse.setRole(String.valueOf(user.getRole()));
                return loginResponse;
            }
            else {
                return null;
            }
        }
        throw new EntityNotFoundException("No user found with email: " + email);
    }

    public boolean checkUser(String email) {
        return userRepository.existsByEmail(email);
    }
}
