
package com.banking.auth.dto;

public class LoginResponse {

    private String message;
    private String token;
    private String email;
    private String fullName;
    private String role;

    public LoginResponse() {
    }

    public LoginResponse(String message, String token,
                         String email, String fullName, String role) {
        this.message = message;
        this.token = token;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
    }

    public String getMessage() {
        return message;
    }

    public String getToken() {
        return token;
    }

    public String getEmail() {
        return email;
    }

    public String getFullName() {
        return fullName;
    }

    public String getRole() {
        return role;
    }
}
