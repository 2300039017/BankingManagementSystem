package com.banking.auth;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordGenerator {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String password = "FinTrustAdmin@2026";

        String hash = encoder.encode(password);

        System.out.println("New BCrypt Hash:");
        System.out.println(hash);

        System.out.println("Verification: " +
                encoder.matches(password, hash));
    }
}