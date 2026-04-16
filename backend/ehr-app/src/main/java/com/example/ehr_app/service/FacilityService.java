package com.example.ehr_app.service;

import com.example.ehr_app.dto.FacilityRequestResponse;
import com.example.ehr_app.repo.FacilityRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class FacilityService {
    @Autowired
    private FacilityRepository facilityRepository;

    public List<FacilityRequestResponse> getAllFacilities() {
        return facilityRepository.findAll()
                .stream()
                .map(facility -> {
                    FacilityRequestResponse fRR = new FacilityRequestResponse();
                    fRR.setId(facility.getId());
                    fRR.setName(facility.getName());
                    return fRR;
                })
                .collect(Collectors.toList());
    }
}
