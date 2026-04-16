package com.example.ehr_app.service;

import com.example.ehr_app.dto.AssignmentRequestResponse;
import com.example.ehr_app.dto.ClinicRequestResponse;
import com.example.ehr_app.dto.DoctorRequestResponse;
import com.example.ehr_app.model.DoctorClinicAssignment;
import com.example.ehr_app.repo.DoctorClinicAssignmentRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AssignmentService {
    @Autowired
    private DoctorClinicAssignmentRepository doctorClinicAssignmentRepository;

    public AssignmentRequestResponse getAssignmentById(Long id) {
        return doctorClinicAssignmentRepository.findById(id)
                .map(assignment -> {
                    AssignmentRequestResponse aRR = new AssignmentRequestResponse();
                    aRR.setId(assignment.getId());
                    DoctorRequestResponse dRR = getDoctorRequestResponse(assignment);
                    aRR.setDoctor(dRR);
                    ClinicRequestResponse cRR = getClinicRequestResponse(assignment);
                    aRR.setClinic(cRR);
                    aRR.setStatus(assignment.getStatus());
                    return aRR;
                })
                .orElseThrow(() -> new EntityNotFoundException("Assignment not found with id: " + id));
    }

    public List<AssignmentRequestResponse> getAllAssignments() {
        return doctorClinicAssignmentRepository.findAll()
                .stream()
                .map(assignments -> {
                    AssignmentRequestResponse aRR = new AssignmentRequestResponse();
                    aRR.setId(assignments.getId());
                    DoctorRequestResponse dRR = getDoctorRequestResponse(assignments);
                    aRR.setDoctor(dRR);
                    ClinicRequestResponse cRR = getClinicRequestResponse(assignments);
                    aRR.setClinic(cRR);
                    aRR.setStatus(assignments.getStatus());
                    return aRR;
                })
                .collect(Collectors.toList());
    }

    public List<AssignmentRequestResponse> getAssignmentsByDoctorId(Long doctorId) {
        return doctorClinicAssignmentRepository.findByDoctorId(doctorId)
                .stream()
                .map(this::convertToAssignmentResponse)
                .collect(Collectors.toList());
    }

    public List<AssignmentRequestResponse> getAssignmentsByDoctorIdAndStatus(Long doctorId, DoctorClinicAssignment.Status status) {
        return doctorClinicAssignmentRepository.findByDoctorIdAndStatus(doctorId, status)
                .stream()
                .map(this::convertToAssignmentResponse)
                .collect(Collectors.toList());
    }

    private AssignmentRequestResponse convertToAssignmentResponse(DoctorClinicAssignment assignment) {
        AssignmentRequestResponse aRR = new AssignmentRequestResponse();
        aRR.setId(assignment.getId());
        DoctorRequestResponse dRR = getDoctorRequestResponse(assignment);
        aRR.setDoctor(dRR);
        ClinicRequestResponse cRR = getClinicRequestResponse(assignment);
        aRR.setClinic(cRR);
        aRR.setStatus(assignment.getStatus());
        return aRR;
    }

    private static DoctorRequestResponse getDoctorRequestResponse(DoctorClinicAssignment assignments) {
        DoctorRequestResponse dRR = new DoctorRequestResponse();
        dRR.setUserId(assignments.getDoctor().getUserId());
        dRR.setName(assignments.getDoctor().getName());
        dRR.setPhone(assignments.getDoctor().getPhone());
        dRR.setSpecialization(assignments.getDoctor().getSpecialization());
        dRR.setConsultation_fee(assignments.getDoctor().getConsultationFee());
        dRR.setExperience_years(assignments.getDoctor().getExperienceYears());
        return dRR;
    }

    private static ClinicRequestResponse getClinicRequestResponse(DoctorClinicAssignment assignments) {
        ClinicRequestResponse cRR = new ClinicRequestResponse();
        cRR.setId(assignments.getClinic().getId());
        cRR.setName(assignments.getClinic().getName());
        cRR.setPhone(assignments.getClinic().getPhone());
        cRR.setAddress(assignments.getClinic().getAddress());
        cRR.setFacilityId(assignments.getClinic().getFacility().getId());
        return cRR;
    }
}
