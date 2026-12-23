
package com.banking.transfer.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.banking.transfer.dto.TransferRequest;
import com.banking.transfer.dto.TransferResult;
import com.banking.transfer.entity.FundTransfer;
import com.banking.transfer.service.FundTransferService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/transfers")
@CrossOrigin(origins = "http://localhost:5173")
public class FundTransferController {

    private final FundTransferService fundTransferService;

    public FundTransferController(FundTransferService fundTransferService) {
        this.fundTransferService = fundTransferService;
    }

    // Transfer money between two accounts
    @PostMapping
    public ResponseEntity<TransferResult> transferFunds(
            @Valid @RequestBody TransferRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(fundTransferService.transferFunds(request));
    }

    // Get all transfer records
    @GetMapping
    public ResponseEntity<List<FundTransfer>> getAllTransfers() {
        return ResponseEntity.ok(
                fundTransferService.getAllTransfers());
    }

    // Get transfers made by a sender
    @GetMapping("/sender/{accountNumber}")
    public ResponseEntity<List<FundTransfer>> getTransfersBySender(
            @PathVariable String accountNumber) {

        return ResponseEntity.ok(
                fundTransferService.getTransfersBySender(accountNumber));
    }

    // Get transfers received by an account
    @GetMapping("/receiver/{accountNumber}")
    public ResponseEntity<List<FundTransfer>> getTransfersByReceiver(
            @PathVariable String accountNumber) {

        return ResponseEntity.ok(
                fundTransferService.getTransfersByReceiver(accountNumber));
    }

    // Handle errors
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleException(
            RuntimeException exception) {

        Map<String, String> error = new HashMap<>();
        error.put("message", exception.getMessage());

        return ResponseEntity.badRequest().body(error);
    }
}
