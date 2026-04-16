package com.example.ehr_app.repo;

import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.model.Clinic;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.model.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByClinic(Clinic clinic);

    List<Appointment> findByDoctor(Doctor doctor);
    
    List<Appointment> findByPatient(Patient patient);
    
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.status NOT IN ('CANCELLED', 'REJECTED', 'COMPLETED') " +
           "AND ((a.appointmentTime <= :endTime AND a.endTime >= :startTime))")
    List<Appointment> findOverlappingAppointmentsForDoctor(
            @Param("doctorId") Long doctorId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
    
    @Query("SELECT a FROM Appointment a WHERE a.clinic.id = :clinicId AND a.status NOT IN ('CANCELLED', 'REJECTED', 'COMPLETED') " +
           "AND ((a.appointmentTime <= :endTime AND a.endTime >= :startTime))")
    List<Appointment> findOverlappingAppointmentsForClinic(
            @Param("clinicId") Long clinicId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
            
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId " +
           "AND a.status NOT IN ('CANCELLED', 'REJECTED', 'COMPLETED') " +
           "AND a.clinic.facility.id != (SELECT c.facility.id FROM Clinic c WHERE c.id = :clinicId) " +
           "AND a.endTime > :startTime " +
           "AND a.endTime <= :startTimeThreshold")
    List<Appointment> findNearbyAppointmentsInDifferentFacility(
            @Param("doctorId") Long doctorId,
            @Param("clinicId") Long clinicId,
            @Param("startTime") LocalDateTime startTime,
            @Param("startTimeThreshold") LocalDateTime startTimeThreshold);
}
