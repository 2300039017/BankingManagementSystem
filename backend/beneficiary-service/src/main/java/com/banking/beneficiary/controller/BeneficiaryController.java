package com.banking.beneficiary.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.banking.beneficiary.dto.BeneficiaryRequest;
import com.banking.beneficiary.entity.Beneficiary;
import com.banking.beneficiary.service.BeneficiaryService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/beneficiaries")
@CrossOrigin(origins = "http://localhost:5173")
public class BeneficiaryController {

    private final BeneficiaryService service;

    public BeneficiaryController(BeneficiaryService service) {
        this.service = service;
    }

    // Add beneficiary
    @PostMapping
    public ResponseEntity<Beneficiary> addBeneficiary(
            @Valid @RequestBody BeneficiaryRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.addBeneficiary(request));
    }

    // Get beneficiaries by customer ID
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Beneficiary>> getBeneficiaries(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                service.getBeneficiaries(customerId));
    }

    // Update beneficiary
    @PutMapping("/{id}")
    public ResponseEntity<Beneficiary> updateBeneficiary(
            @PathVariable Long id,
            @Valid @RequestBody BeneficiaryRequest request) {

        return ResponseEntity.ok(
                service.updateBeneficiary(id, request));
    }

    // Delete beneficiary
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBeneficiary(
            @PathVariable Long id) {

        service.deleteBeneficiary(id);

        return ResponseEntity.ok("Beneficiary deleted successfully");
    }
}