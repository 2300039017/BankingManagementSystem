
package com.banking.account.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClient;

import com.banking.account.entity.Account;
import com.banking.account.repository.AccountRepository;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final RestClient restClient;

    @Value("${transaction.service.url}")
    private String transactionServiceUrl;

    public AccountService(
            AccountRepository accountRepository,
            RestClient restClient) {

        this.accountRepository = accountRepository;
        this.restClient = restClient;
    }

    private String generateAccountNumber() {

        String accountNumber;

        do {
            accountNumber = "FTB"
                    + UUID.randomUUID().toString()
                    .replace("-", "")
                    .substring(0, 12)
                    .toUpperCase();

        } while (accountRepository.existsByAccountNumber(accountNumber));

        return accountNumber;
    }

    public Account createAccount(Account account) {

        if (account.getCustomerId() == null) {
            throw new RuntimeException("Customer ID is required");
        }

        if (account.getAccountType() == null ||
                !(account.getAccountType().equalsIgnoreCase("SAVINGS")
                || account.getAccountType().equalsIgnoreCase("CURRENT"))) {

            throw new RuntimeException(
                    "Account type must be SAVINGS or CURRENT");
        }

        account.setAccountType(account.getAccountType().toUpperCase());
        account.setAccountNumber(generateAccountNumber());
        account.setBalance(BigDecimal.ZERO);
        account.setStatus("ACTIVE");

        return accountRepository.save(account);
    }

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    public Account getAccountById(Long id) {

        return accountRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));
    }

    public Account getAccountByNumber(String accountNumber) {

        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));
    }

    public List<Account> getAccountsByCustomerId(Long customerId) {
        return accountRepository.findByCustomerId(customerId);
    }

    // DEPOSIT
    @Transactional
    public Account deposit(String accountNumber, BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Deposit amount must be positive");
        }

        Account account = getAccountByNumber(accountNumber);

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        account.setBalance(account.getBalance().add(amount));

        Account savedAccount = accountRepository.save(account);

        recordTransaction(accountNumber, "DEPOSIT", amount);

        return savedAccount;
    }

    // WITHDRAWAL
    @Transactional
    public Account withdraw(String accountNumber, BigDecimal amount) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Withdrawal amount must be positive");
        }

        Account account = getAccountByNumber(accountNumber);

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient account balance");
        }

        account.setBalance(account.getBalance().subtract(amount));

        Account savedAccount = accountRepository.save(account);

        recordTransaction(accountNumber, "WITHDRAWAL", amount);

        return savedAccount;
    }

    // FUND TRANSFER
    @Transactional
    public void transferBalance(
            String senderNumber,
            String receiverNumber,
            BigDecimal amount) {

        if (senderNumber == null || senderNumber.isBlank()
                || receiverNumber == null || receiverNumber.isBlank()) {
            throw new RuntimeException("Account numbers are required");
        }

        if (senderNumber.equals(receiverNumber)) {
            throw new RuntimeException(
                    "Sender and receiver cannot be the same");
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new RuntimeException("Transfer amount must be positive");
        }

        // Lock accounts in a consistent order
        String first = senderNumber.compareTo(receiverNumber) < 0
                ? senderNumber : receiverNumber;

        String second = senderNumber.compareTo(receiverNumber) < 0
                ? receiverNumber : senderNumber;

        Account firstAccount = accountRepository
                .findByAccountNumberForUpdate(first)
                .orElseThrow(() ->
                        new RuntimeException("Account not found: " + first));

        Account secondAccount = accountRepository
                .findByAccountNumberForUpdate(second)
                .orElseThrow(() ->
                        new RuntimeException("Account not found: " + second));

        Account sender = senderNumber.equals(first)
                ? firstAccount : secondAccount;

        Account receiver = receiverNumber.equals(first)
                ? firstAccount : secondAccount;

        if (!"ACTIVE".equals(sender.getStatus())
                || !"ACTIVE".equals(receiver.getStatus())) {
            throw new RuntimeException("Both accounts must be active");
        }

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient account balance");
        }

        // Deduct from sender
        sender.setBalance(sender.getBalance().subtract(amount));

        // Add to receiver
        receiver.setBalance(receiver.getBalance().add(amount));

        // Save both account balances
        accountRepository.save(sender);
        accountRepository.save(receiver);

        // Record transfer debit and credit
        recordTransaction(senderNumber, "TRANSFER_DEBIT", amount);
        recordTransaction(receiverNumber, "TRANSFER_CREDIT", amount);
    }

    // TRANSACTION HISTORY
    private void recordTransaction(
            String accountNumber,
            String transactionType,
            BigDecimal amount) {

        TransactionRequest request = new TransactionRequest(
                accountNumber, transactionType, amount);

        restClient.post()
                .uri(transactionServiceUrl + "/api/transactions")
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }

    private record TransactionRequest(
            String accountNumber,
            String transactionType,
            BigDecimal amount) {
    }
}
