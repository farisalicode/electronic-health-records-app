package com.example.ehr_app.repo;

import com.example.ehr_app.model.DoctorClinicAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface DoctorClinicAssignmentRepository extends JpaRepository<DoctorClinicAssignment, Long> {
    @Query("SELECT dca FROM DoctorClinicAssignment dca " +
            "WHERE dca.doctor.id = :doctorId AND dca.clinic.id = :clinicId")
    DoctorClinicAssignment findByDoctorIdAndClinicId(@Param("doctorId") Long doctorId,
                                                     @Param("clinicId") Long clinicId);
                                                     
    @Query("SELECT dca FROM DoctorClinicAssignment dca WHERE dca.doctor.userId = :doctorId AND dca.status = :status")
    List<DoctorClinicAssignment> findByDoctorIdAndStatus(@Param("doctorId") Long doctorId,
                                                         @Param("status") DoctorClinicAssignment.Status status);
                                                         
    @Query("SELECT dca FROM DoctorClinicAssignment dca WHERE dca.doctor.userId = :doctorId")
    List<DoctorClinicAssignment> findByDoctorId(@Param("doctorId") Long doctorId);
}