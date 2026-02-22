package com.example.demo.payload;

public class VerifyResetCodeRequest {

    private String email;
    private String code;
    private String newPassword;   // 🔥 AJOUTÉ

    public VerifyResetCodeRequest() {
    }

    public String getEmail() {
        return email;
    }

    public String getCode() {
        return code;
    }

    public String getNewPassword() {   // 🔥 AJOUTÉ
        return newPassword;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public void setNewPassword(String newPassword) {   // 🔥 AJOUTÉ
        this.newPassword = newPassword;
    }
}