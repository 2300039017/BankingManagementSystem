
package com.banking.transfer.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.banking.transfer.dto.TransferRequest;
import com.banking.transfer.dto.TransferResult;
import com.banking.transfer.entity.FundTransfer;
import com.banking.transfer.repository.FundTransferRepository;

@Service
public class FundTransferService {

    private final FundTransferRepository fundTransferRepository;
    private final RestClient restClient;

    @Value("${account.service.url}")
    private String accountServiceUrl;

    public FundTransferService(
            FundTransferRepository fundTransferRepository,
            RestClient restClient) {

        this.fundTransferRepository = fundTransferRepository;
        this.restClient = restClient;
    }

    public TransferResult transferFunds(TransferRequest request) {

        if (request.getSenderAccountNumber() == null ||
                request.getSenderAccountNumber().isBlank()) {
            throw new RuntimeException("Sender account number is required");
        }

        if (request.getReceiverAccountNumber() == null ||
                request.getReceiverAccountNumber().isBlank()) {
            throw new RuntimeException("Receiver account number is required");
        }

        if (request.getSenderAccountNumber()
                .equalsIgnoreCase(request.getReceiverAccountNumber())) {
            throw new RuntimeException(
                    "Sender and receiver accounts must be different");
        }

        if (request.getAmount() == null ||
                request.getAmount().signum() <= 0) {
            throw new RuntimeException(
                    "Transfer amount must be greater than zero");
        }

        // Call Account Service using the complete URL.
        restClient.post()
                .uri(accountServiceUrl
                        + "/api/accounts/internal/transfer"
                        + "?senderAccountNumber={sender}"
                        + "&receiverAccountNumber={receiver}"
                        + "&amount={amount}",
                        request.getSenderAccountNumber(),
                        request.getReceiverAccountNumber(),
                        request.getAmount())
                .retrieve()
                .body(String.class);

        // Save transfer history after Account Service succeeds.
        FundTransfer transfer = new FundTransfer();

        transfer.setSenderAccountNumber(
                request.getSenderAccountNumber());

        transfer.setReceiverAccountNumber(
                request.getReceiverAccountNumber());

        transfer.setAmount(request.getAmount());
        transfer.setStatus("SUCCESS");

        fundTransferRepository.save(transfer);

        return new TransferResult(
                "Money transferred successfully",
                request.getSenderAccountNumber(),
                request.getReceiverAccountNumber(),
                request.getAmount(),
                "SUCCESS");
    }

    public List<FundTransfer> getAllTransfers() {
        return fundTransferRepository.findAll();
    }

    public List<FundTransfer> getTransfersBySender(String accountNumber) {
        return fundTransferRepository
                .findBySenderAccountNumberOrderByTransferDateDesc(accountNumber);
    }

    public List<FundTransfer> getTransfersByReceiver(String accountNumber) {
        return fundTransferRepository
                .findByReceiverAccountNumberOrderByTransferDateDesc(accountNumber);
    }
}
