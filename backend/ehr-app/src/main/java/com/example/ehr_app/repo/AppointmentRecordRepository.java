package com.example.ehr_app.repo;

import com.example.ehr_app.model.Appointment;
import com.example.ehr_app.model.AppointmentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AppointmentRecordRepository extends JpaRepository<AppointmentRecord, Long> {
    Optional<AppointmentRecord> findByAppointment(Appointment appointment);
    
    @Query("SELECT ar FROM AppointmentRecord ar WHERE ar.appointment.doctor.id = :doctorId")
    List<AppointmentRecord> findByDoctorId(@Param("doctorId") Long doctorId);
}
