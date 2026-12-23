
package com.banking.transfer.dto;

import java.math.BigDecimal;

public class TransferResult {

    private String message;
    private String senderAccountNumber;
    private String receiverAccountNumber;
    private BigDecimal amount;
    private String status;

    public TransferResult(String message,
            String senderAccountNumber,
            String receiverAccountNumber,
            BigDecimal amount,
            String status) {

        this.message = message;
        this.senderAccountNumber = senderAccountNumber;
        this.receiverAccountNumber = receiverAccountNumber;
        this.amount = amount;
        this.status = status;
    }

    public String getMessage() {
        return message;
    }

    public String getSenderAccountNumber() {
        return senderAccountNumber;
    }

    public String getReceiverAccountNumber() {
        return receiverAccountNumber;
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public String getStatus() {
        return status;
    }
}
