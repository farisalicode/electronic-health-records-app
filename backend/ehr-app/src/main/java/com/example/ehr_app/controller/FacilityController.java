package com.example.ehr_app.controller;

import com.example.ehr_app.dto.FacilityRequestResponse;
import com.example.ehr_app.service.FacilityService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/ehr-app/facilities")
public class FacilityController {
    @Autowired
    private FacilityService facilityService;

    @GetMapping
    public ResponseEntity<List<FacilityRequestResponse>> getFacilities() {
        List<FacilityRequestResponse> facilities = facilityService.getAllFacilities();
        if (facilities.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(facilities); // returns 200 OK with the facility list
    }
}
