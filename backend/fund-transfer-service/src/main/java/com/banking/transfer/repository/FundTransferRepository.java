
package com.banking.transfer.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.banking.transfer.entity.FundTransfer;

@Repository
public interface FundTransferRepository
        extends JpaRepository<FundTransfer, Long> {

    List<FundTransfer> findBySenderAccountNumberOrderByTransferDateDesc(
            String senderAccountNumber);

    List<FundTransfer> findByReceiverAccountNumberOrderByTransferDateDesc(
            String receiverAccountNumber);
}
