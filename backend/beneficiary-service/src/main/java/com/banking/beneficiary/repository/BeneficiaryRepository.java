package com.banking.beneficiary.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.banking.beneficiary.entity.Beneficiary;

public interface BeneficiaryRepository extends JpaRepository<Beneficiary, Long> {

    List<Beneficiary> findByCustomerId(Long customerId);

    boolean existsByCustomerIdAndAccountNumber(
        Long customerId, String accountNumber
    );
}