package com.example.demo.controller;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.AttestationDTO;
import com.example.demo.service.AttestationService;

@RestController
@RequestMapping("/api/attestations")
public class AttestationController {

    private static final Logger log = LoggerFactory.getLogger(AttestationController.class);

    private final AttestationService attestationService;

    public AttestationController(AttestationService attestationService) {
        this.attestationService = attestationService;
    }

    @GetMapping("/eligibility/{userId}")
    public ResponseEntity<Map<String, Object>> checkEligibility(@PathVariable Long userId) {
        boolean eligible   = attestationService.isEligible(userId);
        boolean hasAlready = attestationService.hasAttestation(userId);
        AttestationDTO dto = attestationService.getByUserId(userId);
        return ResponseEntity.ok(Map.of(
            "eligible",    eligible,
            "hasAlready",  hasAlready,
            "attestation", dto != null ? dto : Map.of()
        ));
    }

    @PostMapping("/generate/{userId}")
    public ResponseEntity<?> generate(@PathVariable Long userId) {
        log.info("=== [ATTEST] generate called for userId={} ===", userId);
        try {
            AttestationDTO dto = attestationService.generateOrGet(userId);
            log.info("[ATTEST] SUCCESS — reference={}", dto.getReference());
            return ResponseEntity.ok(dto);
        } catch (IllegalStateException e) {
            log.error("[ATTEST] REFUSED (400) — reason: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("[ATTEST] INTERNAL ERROR (500) — {}", e.getMessage(), e);
            return ResponseEntity.internalServerError().body(Map.of("error", "Erreur interne : " + e.getMessage()));
        }
    }

    @PostMapping("/mark-downloaded/{userId}")
    public ResponseEntity<?> markDownloaded(@PathVariable Long userId) {
        try {
            AttestationDTO dto = attestationService.markDownloaded(userId);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getByUser(@PathVariable Long userId) {
        AttestationDTO dto = attestationService.getByUserId(userId);
        if (dto == null) return ResponseEntity.ok(Map.of("exists", false));
        return ResponseEntity.ok(dto);
    }
}
