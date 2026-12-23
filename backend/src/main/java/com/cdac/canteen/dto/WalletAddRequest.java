package com.cdac.canteen.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public class WalletAddRequest {

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "10.0", message = "Minimum top-up amount is ₹10")
    @DecimalMax(value = "5000.0", message = "Maximum top-up amount per transaction is ₹5,000")
    private Double amount;

    private String paymentMode = "UPI (Demo)";

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }

    public String getPaymentMode() {
        return paymentMode;
    }

    public void setPaymentMode(String paymentMode) {
        this.paymentMode = paymentMode;
    }
}
