package com.example.ehr_app.repo;

import com.example.ehr_app.model.Clinic;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClinicRepository extends JpaRepository<Clinic, Long> {
    List<Clinic> findByFacilityId(Long facilityId);
}
