
package com.banking.account.controller;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.banking.account.entity.Account;
import com.banking.account.service.AccountService;

@RestController
@RequestMapping("/api/accounts")
@CrossOrigin(origins = "http://localhost:5173")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // Create a new account
    @PostMapping
    public ResponseEntity<Account> createAccount(
            @RequestBody Account account) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(accountService.createAccount(account));
    }

    // Get all accounts
    @GetMapping
    public ResponseEntity<List<Account>> getAllAccounts() {

        return ResponseEntity.ok(
                accountService.getAllAccounts());
    }

    // Get account by ID
    @GetMapping("/{id}")
    public ResponseEntity<Account> getAccountById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                accountService.getAccountById(id));
    }

    // Get account by account number
    @GetMapping("/number/{accountNumber}")
    public ResponseEntity<Account> getAccountByNumber(
            @PathVariable String accountNumber) {

        return ResponseEntity.ok(
                accountService.getAccountByNumber(accountNumber));
    }

    // Get customer accounts
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Account>> getAccountsByCustomerId(
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                accountService.getAccountsByCustomerId(customerId));
    }

    // Deposit money
    @PostMapping("/deposit/{accountNumber}")
    public ResponseEntity<Account> deposit(
            @PathVariable String accountNumber,
            @RequestParam BigDecimal amount) {

        return ResponseEntity.ok(
                accountService.deposit(accountNumber, amount));
    }

    // Withdraw money
    @PostMapping("/withdraw/{accountNumber}")
    public ResponseEntity<Account> withdraw(
            @PathVariable String accountNumber,
            @RequestParam BigDecimal amount) {

        return ResponseEntity.ok(
                accountService.withdraw(accountNumber, amount));
    }

    // Transfer money between two accounts
    @PostMapping("/internal/transfer")
    public ResponseEntity<String> transferBalance(
            @RequestParam String senderAccountNumber,
            @RequestParam String receiverAccountNumber,
            @RequestParam BigDecimal amount) {

        accountService.transferBalance(
                senderAccountNumber,
                receiverAccountNumber,
                amount);

        return ResponseEntity.ok(
                "Money transferred successfully");
    }

    // Handle errors
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(
            RuntimeException exception) {

        Map<String, String> error = new HashMap<>();
        error.put("message", exception.getMessage());

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(error);
    }
}
