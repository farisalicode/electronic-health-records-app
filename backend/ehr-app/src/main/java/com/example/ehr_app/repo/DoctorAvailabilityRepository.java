package com.example.ehr_app.repo;

import com.example.ehr_app.model.Clinic;
import com.example.ehr_app.model.Doctor;
import com.example.ehr_app.model.DoctorAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface DoctorAvailabilityRepository extends JpaRepository<DoctorAvailability, Long> {
    List<DoctorAvailability> findByDoctorAndClinic(Doctor doctor, Clinic clinic);
    
    List<DoctorAvailability> findByDoctor(Doctor doctor);
    
    List<DoctorAvailability> findByClinic(Clinic clinic);
    
    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor = :doctor AND da.clinic = :clinic " +
           "AND ((da.startTime <= :endTime AND da.endTime >= :startTime))")
    List<DoctorAvailability> findOverlappingAvailabilities(
            @Param("doctor") Doctor doctor, 
            @Param("clinic") Clinic clinic, 
            @Param("startTime") LocalDateTime startTime, 
            @Param("endTime") LocalDateTime endTime);
    
    @Query("SELECT da FROM DoctorAvailability da " +
           "WHERE da.doctor = :doctor AND da.clinic = :clinic " +
           "AND ((da.endTime = :startTime) OR (da.startTime = :endTime))")
    List<DoctorAvailability> findAdjacentAvailabilities(
            @Param("doctor") Doctor doctor, 
            @Param("clinic") Clinic clinic, 
            @Param("startTime") LocalDateTime startTime, 
            @Param("endTime") LocalDateTime endTime);
            
    @Query("SELECT da FROM DoctorAvailability da " +
           "WHERE da.doctor = :doctor AND da.clinic = :clinic " +
           "AND ((da.startTime <= :startTime AND da.endTime >= :startTime) OR " +
           "(da.startTime <= :endTime AND da.endTime >= :endTime) OR " +
           "(da.startTime >= :startTime AND da.endTime <= :endTime))")
    List<DoctorAvailability> findMergeableAvailabilities(
            @Param("doctor") Doctor doctor, 
            @Param("clinic") Clinic clinic, 
            @Param("startTime") LocalDateTime startTime, 
            @Param("endTime") LocalDateTime endTime);
            
    @Query("SELECT da FROM DoctorAvailability da WHERE da.doctor = :doctor " +
           "AND ((da.startTime <= :endTime AND da.endTime >= :startTime))")
    List<DoctorAvailability> findOverlappingAvailabilitiesAcrossClinics(
            @Param("doctor") Doctor doctor, 
            @Param("startTime") LocalDateTime startTime, 
            @Param("endTime") LocalDateTime endTime);
}
