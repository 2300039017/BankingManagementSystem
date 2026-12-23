
package com.banking.transaction.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.banking.transaction.entity.Transaction;
import com.banking.transaction.repository.TransactionRepository;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public Transaction createTransaction(Transaction transaction) {

        if (transaction.getAccountNumber() == null ||
                transaction.getAccountNumber().isBlank()) {
            throw new RuntimeException("Account number is required");
        }

        if (transaction.getTransactionType() == null ||
                (!transaction.getTransactionType().equalsIgnoreCase("DEPOSIT")
                && !transaction.getTransactionType().equalsIgnoreCase("WITHDRAWAL"))) {
            throw new RuntimeException("Transaction type must be DEPOSIT or WITHDRAWAL");
        }

        if (transaction.getAmount() == null ||
                transaction.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Amount must be greater than zero");
        }

        transaction.setTransactionType(
                transaction.getTransactionType().toUpperCase());

        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    public Transaction getTransactionById(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Transaction not found"));
    }

    public List<Transaction> getTransactionsByAccountNumber(String accountNumber) {
        return transactionRepository
                .findByAccountNumberOrderByTransactionDateDesc(accountNumber);
    }

    public List<Transaction> getTransactionsByType(String transactionType) {
        return transactionRepository.findByTransactionType(
                transactionType.toUpperCase());
    }
}
