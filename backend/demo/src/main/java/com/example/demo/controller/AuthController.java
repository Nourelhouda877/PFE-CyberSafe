package com.example.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.ForgotPasswordRequest;
import com.example.demo.payload.JwtAuthResponse;
import com.example.demo.payload.LoginRequest;
import com.example.demo.payload.RegisterRequest;
import com.example.demo.payload.ResetPasswordRequest;
import com.example.demo.payload.VerifyResetCodeRequest;
import com.example.demo.service.AuthService;
import com.example.demo.service.PasswordResetService;
import com.example.demo.service.RecaptchaService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private PasswordResetService passwordResetService;

    // ── reCAPTCHA ─────────────────────────────────────────────────────────────
    @Autowired
    private RecaptchaService recaptchaService;
    // ─────────────────────────────────────────────────────────────────────────

    // ─── LOGIN UTILISATEUR (ENFANT / PROFESSIONNEL) ───────────────────────────
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // ─── LOGIN ADMIN (vérifie role=ADMIN côté backend) ────────────────────────
    @PostMapping("/admin/login")
    public ResponseEntity<?> adminLogin(@RequestBody LoginRequest request) {
        JwtAuthResponse response = authService.login(request);

        if (!"ADMIN".equals(response.getUserRole())) {
            return ResponseEntity.status(403)
                    .body(new ApiResponse(false, "Accès refusé : vous n'êtes pas administrateur."));
        }

        return ResponseEntity.ok(response);
    }

    // ─── REGISTER (avec vérification reCAPTCHA) ───────────────────────────────
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        // ── 1. Vérifier le token reCAPTCHA avant tout ─────────────────────────
        boolean captchaOk = recaptchaService.verify(request.getRecaptchaToken());
        if (!captchaOk) {
            return ResponseEntity.badRequest()
                .body(new ApiResponse(false,
                    "Vérification anti-robot échouée. Veuillez cocher la case reCAPTCHA."));
        }
        // ─────────────────────────────────────────────────────────────────────

        return ResponseEntity.ok(authService.register(request));
    }

    // ─── MOT DE PASSE OUBLIÉ ──────────────────────────────────────────────────
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            passwordResetService.createToken(request.getEmail());
        } catch (RuntimeException e) {
            // Ne pas révéler si l'email existe — toujours retourner 200
        }
        return ResponseEntity.ok(new ApiResponse(true,
            "Si cet email existe, un code de vérification a été envoyé"));
    }

    @PostMapping("/verify-reset-code")
    public ResponseEntity<?> verifyResetCode(@RequestBody VerifyResetCodeRequest request) {
        try {
            passwordResetService.verifyResetCode(request);
            return ResponseEntity.ok(new ApiResponse(true, "Mot de passe réinitialisé avec succès"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestParam("token") String token,
                                           @RequestBody ResetPasswordRequest request) {
        try {
            passwordResetService.resetPassword(token, request);
            return ResponseEntity.ok(new ApiResponse(true, "Mot de passe réinitialisé avec succès"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }
}
