package com.example.ehr_app.service;

import com.example.ehr_app.dto.DoctorClinicAssignmentRequest;
import com.example.ehr_app.model.*;
import com.example.ehr_app.repo.*;
import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class DoctorClinicService {
    @Autowired
    private DoctorClinicAssignmentRepository doctorClinicAssignmentRepository;
    @Autowired
    private ClinicRepository clinicRepository;
    @Autowired
    private DoctorRepository doctorRepository;

    @Transactional
    public void removeDoctorFromClinic(DoctorClinicAssignmentRequest doctorClinicAssignmentRequest) {
        Optional<DoctorClinicAssignment> doctorClinicAssignment1 = Optional.ofNullable(doctorClinicAssignmentRepository.findByDoctorIdAndClinicId(doctorClinicAssignmentRequest.getDoctorId(), doctorClinicAssignmentRequest.getClinicId()));
        if (doctorClinicAssignment1.isPresent()) {
            doctorClinicAssignmentRepository.delete(doctorClinicAssignment1.get());
            return;
        }
        throw new EntityNotFoundException("Assignment not found or already removed");
    }

    @Transactional
    public boolean assignDoctorToClinic(DoctorClinicAssignmentRequest doctorClinicAssignmentRequest) {
        Optional<DoctorClinicAssignment> doctorClinicAssignment1 = Optional.ofNullable(doctorClinicAssignmentRepository.findByDoctorIdAndClinicId(doctorClinicAssignmentRequest.getDoctorId(), doctorClinicAssignmentRequest.getClinicId()));
        if (doctorClinicAssignment1.isPresent()) {
            DoctorClinicAssignment doctorClinicAssignment = doctorClinicAssignment1.get();
            doctorClinicAssignment.setStatus(doctorClinicAssignmentRequest.getStatus());
            doctorClinicAssignmentRepository.save(doctorClinicAssignment);
            return false;
        }
        DoctorClinicAssignment doctorClinicAssignment = new DoctorClinicAssignment();
        doctorClinicAssignment.setStatus(doctorClinicAssignmentRequest.getStatus());
        // Fetch Clinic (throws if not found)
        Clinic clinic = clinicRepository.findById(doctorClinicAssignmentRequest.getClinicId())
                .orElseThrow(() -> new EntityNotFoundException("Clinic not found"));
        doctorClinicAssignment.setClinic(clinic);
        // Fetch Doctor (throws if not found)
        Doctor doctor = doctorRepository.findById(doctorClinicAssignmentRequest.getDoctorId())
                .orElseThrow(() -> new EntityNotFoundException("Doctor not found"));
        doctorClinicAssignment.setDoctor(doctor);
        doctorClinicAssignmentRepository.save(doctorClinicAssignment);
        return true;
    }
}
