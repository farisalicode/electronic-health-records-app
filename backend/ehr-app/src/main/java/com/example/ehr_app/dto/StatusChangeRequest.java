package com.example.ehr_app.dto;

import com.example.ehr_app.model.Appointment;

public class StatusChangeRequest {
    private Appointment.Status status;

    public StatusChangeRequest() {}

    public Appointment.Status getStatus() {
        return status;
    }

    public void setStatus(Appointment.Status status) {
        this.status = status;
    }
}
