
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

    @Value("${notification.service.url}")
    private String notificationServiceUrl;

    public AccountService(
            AccountRepository accountRepository,
            RestClient restClient) {

        this.accountRepository = accountRepository;
        this.restClient = restClient;
    }

    // Generate unique account number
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

    // Create account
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

    // Get all accounts
    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    // Get account by ID
    public Account getAccountById(Long id) {

        return accountRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));
    }

    // Get account by account number
    public Account getAccountByNumber(String accountNumber) {

        return accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));
    }

    // Get accounts by customer ID
    public List<Account> getAccountsByCustomerId(Long customerId) {
        return accountRepository.findByCustomerId(customerId);
    }

    // Deposit
    @Transactional
    public Account deposit(String accountNumber, BigDecimal amount) {

        validateAmount(amount);

        Account account = accountRepository
                .findByAccountNumberForUpdate(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        account.setBalance(account.getBalance().add(amount));

        Account savedAccount = accountRepository.save(account);

        recordTransaction(accountNumber, "DEPOSIT", amount);

        sendNotification(
                account.getCustomerId(),
                "Deposit Successful",
                "₹" + amount
                        + " deposited successfully into account "
                        + accountNumber + "."
        );

        return savedAccount;
    }

    // Withdrawal
    @Transactional
    public Account withdraw(String accountNumber, BigDecimal amount) {

        validateAmount(amount);

        Account account = accountRepository
                .findByAccountNumberForUpdate(accountNumber)
                .orElseThrow(() ->
                        new RuntimeException("Account not found"));

        if (!"ACTIVE".equals(account.getStatus())) {
            throw new RuntimeException("Account is not active");
        }

        if (account.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient account balance");
        }

        account.setBalance(account.getBalance().subtract(amount));

        Account savedAccount = accountRepository.save(account);

        recordTransaction(accountNumber, "WITHDRAWAL", amount);

        sendNotification(
                account.getCustomerId(),
                "Withdrawal Successful",
                "₹" + amount
                        + " withdrawn successfully from account "
                        + accountNumber + "."
        );

        return savedAccount;
    }

    // Validate amount
    private void validateAmount(BigDecimal amount) {

        if (amount == null ||
                amount.compareTo(BigDecimal.ZERO) <= 0) {

            throw new RuntimeException(
                    "Amount must be greater than zero");
        }
    }

    // Fund transfer with automatic notifications
    @Transactional
    public void transferBalance(
            String senderNumber,
            String receiverNumber,
            BigDecimal amount) {

        if (senderNumber == null || senderNumber.isBlank()
                || receiverNumber == null || receiverNumber.isBlank()) {

            throw new RuntimeException("Account numbers are required");
        }

        if (senderNumber.equalsIgnoreCase(receiverNumber)) {
            throw new RuntimeException(
                    "Sender and receiver cannot be the same");
        }

        validateAmount(amount);

        // Lock accounts in consistent order
        String first = senderNumber.compareToIgnoreCase(receiverNumber) < 0
                ? senderNumber : receiverNumber;

        String second = senderNumber.compareToIgnoreCase(receiverNumber) < 0
                ? receiverNumber : senderNumber;

        Account firstAccount = accountRepository
                .findByAccountNumberForUpdate(first)
                .orElseThrow(() ->
                        new RuntimeException("Account not found: " + first));

        Account secondAccount = accountRepository
                .findByAccountNumberForUpdate(second)
                .orElseThrow(() ->
                        new RuntimeException("Account not found: " + second));

        // Identify sender and receiver
        Account sender = senderNumber.equalsIgnoreCase(first)
                ? firstAccount : secondAccount;

        Account receiver = receiverNumber.equalsIgnoreCase(first)
                ? firstAccount : secondAccount;

        if (!"ACTIVE".equals(sender.getStatus())
                || !"ACTIVE".equals(receiver.getStatus())) {

            throw new RuntimeException("Both accounts must be active");
        }

        if (sender.getBalance().compareTo(amount) < 0) {
            throw new RuntimeException("Insufficient account balance");
        }

        // Deduct amount from sender
        sender.setBalance(sender.getBalance().subtract(amount));

        // Add amount to receiver
        receiver.setBalance(receiver.getBalance().add(amount));

        // Save both accounts
        accountRepository.save(sender);
        accountRepository.save(receiver);

        // Record sender transaction
        recordTransaction(
                senderNumber,
                "TRANSFER_DEBIT",
                amount
        );

        // Record receiver transaction
        recordTransaction(
                receiverNumber,
                "TRANSFER_CREDIT",
                amount
        );

        System.out.println("Fund transfer completed.");

        // Notify sender
        System.out.println("Sending sender notification...");

        sendNotification(
                sender.getCustomerId(),
                "Money Transfer Successful",
                "₹" + amount
                        + " transferred successfully to account "
                        + receiverNumber + "."
        );

        // Notify receiver
        System.out.println("Sending receiver notification...");

        sendNotification(
                receiver.getCustomerId(),
                "Money Received",
                "₹" + amount
                        + " received successfully from account "
                        + senderNumber + "."
        );

        System.out.println("Both transfer notifications processed.");
    }

    // Record transaction in Transaction Service
    private void recordTransaction(
            String accountNumber,
            String transactionType,
            BigDecimal amount) {

        TransactionRequest request = new TransactionRequest(
                accountNumber,
                transactionType,
                amount
        );

        restClient.post()
                .uri(transactionServiceUrl + "/api/transactions")
                .body(request)
                .retrieve()
                .toBodilessEntity();
    }

    // Send notification to Notification Service
    private void sendNotification(
            Long customerId,
            String title,
            String message) {

        NotificationRequest request = new NotificationRequest(
                customerId,
                title,
                message,
                "ACCOUNT"
        );

        try {
            restClient.post()
                    .uri(notificationServiceUrl + "/api/notifications")
                    .body(request)
                    .retrieve()
                    .toBodilessEntity();

            System.out.println(
                    "Notification sent: " + title
                    + " | Customer ID: " + customerId);

        } catch (Exception e) {

            System.err.println(
                    "Notification failed for customer "
                    + customerId + ": " + e.getMessage());
        }
    }

    // Transaction request
    private record TransactionRequest(
            String accountNumber,
            String transactionType,
            BigDecimal amount) {
    }

    // Notification request
    private record NotificationRequest(
            Long customerId,
            String title,
            String message,
            String notificationType) {
    }
}
