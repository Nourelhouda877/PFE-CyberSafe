package com.example.demo.exception;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ── 401 : mauvais identifiants ────────────────────────────────────────────
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleBadCredentials(BadCredentialsException ex) {
        System.err.println("[GlobalExceptionHandler] BadCredentialsException: " + ex.getMessage());
        Map<String, String> body = new HashMap<>();
        body.put("message", "Email ou mot de passe incorrect");
        body.put("type", "BadCredentialsException");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    // ── 401 : utilisateur introuvable (lancé par UserDetailsService) ──────────
    @ExceptionHandler(UsernameNotFoundException.class)
    public ResponseEntity<Map<String, String>> handleUsernameNotFound(UsernameNotFoundException ex) {
        System.err.println("[GlobalExceptionHandler] UsernameNotFoundException: " + ex.getMessage());
        Map<String, String> body = new HashMap<>();
        body.put("message", "Email ou mot de passe incorrect");
        body.put("type", "UsernameNotFoundException");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(body);
    }

    // ── 403 : compte suspendu (actif = false) ────────────────────────────────
    @ExceptionHandler({DisabledException.class, LockedException.class})
    public ResponseEntity<Map<String, String>> handleDisabled(Exception ex) {
        System.err.println("[GlobalExceptionHandler] Account suspended: " + ex.getMessage());
        Map<String, String> body = new HashMap<>();
        body.put("message", "Votre compte est suspendu. Contactez l'administrateur.");
        body.put("type", "AccountSuspended");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }

    // ── 400 : toute autre RuntimeException métier ─────────────────────────────
    // (ex: "email déjà utilisé", "utilisateur introuvable" depuis AuthService)
    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntime(RuntimeException ex) {
        System.err.println("[GlobalExceptionHandler] RuntimeException: " + ex.getMessage());
        ex.printStackTrace();
        Map<String, String> body = new HashMap<>();
        body.put("message", ex.getMessage() != null ? ex.getMessage() : "Erreur interne");
        body.put("type", ex.getClass().getSimpleName());
        return ResponseEntity.badRequest().body(body);
    }

    // ── 500 : toute autre exception inattendue ────────────────────────────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleAll(Exception ex) {
        System.err.println("[GlobalExceptionHandler] Exception: " + ex.getClass().getSimpleName() + " - " + ex.getMessage());
        ex.printStackTrace();
        Map<String, String> body = new HashMap<>();
        body.put("message", ex.getMessage() != null ? ex.getMessage() : ex.getClass().getSimpleName());
        body.put("type", ex.getClass().getSimpleName());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }
}
