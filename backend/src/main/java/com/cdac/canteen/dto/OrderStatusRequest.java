package com.cdac.canteen.dto;

import jakarta.validation.constraints.NotBlank;

public class OrderStatusRequest {

    @NotBlank(message = "Order status is required")
    private String status; // Placed, Preparing, Ready, Completed, Cancelled

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
