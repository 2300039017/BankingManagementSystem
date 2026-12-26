package com.banking.beneficiary.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.banking.beneficiary.dto.BeneficiaryRequest;
import com.banking.beneficiary.entity.Beneficiary;
import com.banking.beneficiary.repository.BeneficiaryRepository;

@Service
public class BeneficiaryService {

    private final BeneficiaryRepository repository;

    public BeneficiaryService(BeneficiaryRepository repository) {
        this.repository = repository;
    }

    public Beneficiary addBeneficiary(BeneficiaryRequest request) {

        if (request.getCustomerId() <= 0) {
            throw new RuntimeException("Invalid customer ID");
        }

        if (repository.existsByCustomerIdAndAccountNumber(
                request.getCustomerId(), request.getAccountNumber())) {
            throw new RuntimeException("Beneficiary already exists");
        }

        Beneficiary beneficiary = new Beneficiary();

        beneficiary.setCustomerId(request.getCustomerId());
        beneficiary.setBeneficiaryName(request.getBeneficiaryName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setIfscCode(request.getIfscCode());

        return repository.save(beneficiary);
    }

    public List<Beneficiary> getBeneficiaries(Long customerId) {
        return repository.findByCustomerId(customerId);
    }
   

    public Beneficiary updateBeneficiary(
            Long id, BeneficiaryRequest request) {

        Beneficiary beneficiary = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Beneficiary not found"));

        if (!beneficiary.getCustomerId().equals(request.getCustomerId())) {
            throw new RuntimeException("Customer ID cannot be changed");
        }

        beneficiary.setBeneficiaryName(request.getBeneficiaryName());
        beneficiary.setAccountNumber(request.getAccountNumber());
        beneficiary.setBankName(request.getBankName());
        beneficiary.setIfscCode(request.getIfscCode());

        return repository.save(beneficiary);
    }

    public void deleteBeneficiary(Long id) {

        Beneficiary beneficiary = repository.findById(id)
                .orElseThrow(() ->
                    new RuntimeException("Beneficiary not found"));

        repository.delete(beneficiary);
    }
    public List<Beneficiary> getAllBeneficiaries() {
        return repository.findAll();
    }
}