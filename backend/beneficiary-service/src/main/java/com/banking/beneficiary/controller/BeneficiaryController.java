
package com.banking.beneficiary.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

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

    // Get all beneficiaries
    @GetMapping
    public ResponseEntity<List<Beneficiary>> getAllBeneficiaries() {

        return ResponseEntity.ok(service.getAllBeneficiaries());
    }

    // Get beneficiaries by customer ID
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Beneficiary>> getBeneficiaries(
            @PathVariable("customerId") Long customerId) {

        return ResponseEntity.ok(
                service.getBeneficiaries(customerId));
    }

    // Update beneficiary
    @PutMapping("/{id}")
    public ResponseEntity<Beneficiary> updateBeneficiary(
            @PathVariable("id") Long id,
            @Valid @RequestBody BeneficiaryRequest request) {

        return ResponseEntity.ok(
                service.updateBeneficiary(id, request));
    }

    // Delete beneficiary
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteBeneficiary(
            @PathVariable("id") Long id) {

        service.deleteBeneficiary(id);

        return ResponseEntity.ok("Beneficiary deleted successfully");
    }
}
