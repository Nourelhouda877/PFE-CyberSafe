package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.demo.dto.AttestationDTO;
import com.example.demo.entity.Attestation;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.repository.AttestationRepository;
import com.example.demo.repository.UserRepository;

@Service
public class AttestationService {

    private static final Logger log = LoggerFactory.getLogger(AttestationService.class);

    private final AttestationRepository attestationRepository;
    private final UserRepository userRepository;

    public AttestationService(AttestationRepository attestationRepository,
                              UserRepository userRepository) {
        this.attestationRepository = attestationRepository;
        this.userRepository = userRepository;
    }

    public boolean isEligible(Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            log.warn("[ATTEST] isEligible: user {} NOT FOUND in DB", userId);
            return false;
        }
        log.info("[ATTEST] isEligible: userId={} | niveau={} | profil={}",
            userId, user.getNiveau(), user.getProfil());

        if (user.getNiveau() != Niveau.EXPERT) {
            log.warn("[ATTEST] isEligible: REFUSED — niveau is {} (not EXPERT)", user.getNiveau());
            return false;
        }
        log.info("[ATTEST] isEligible: ELIGIBLE ✓");
        return true;
    }

    public boolean hasAttestation(Long userId) {
        return attestationRepository.existsByUserId(userId);
    }

    public AttestationDTO generateOrGet(Long userId) {
        log.info("[ATTEST] generateOrGet called for userId={}", userId);

        Optional<Attestation> existing = attestationRepository.findByUserId(userId);
        if (existing.isPresent()) {
            log.info("[ATTEST] Attestation already exists — returning existing ref={}",
                existing.get().getReference());
            return toDTO(existing.get());
        }

        boolean eligible = isEligible(userId);
        log.info("[ATTEST] isEligible result: {}", eligible);

        if (!eligible) {
            log.error("[ATTEST] generateOrGet BLOCKED — user {} not eligible", userId);
            throw new IllegalStateException("Utilisateur non éligible à l'attestation.");
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("Utilisateur introuvable."));

        String year = String.valueOf(LocalDateTime.now().getYear());
        long count = attestationRepository.count() + 1;
        String reference = String.format("CERT-%s-%03d", year, count);

        Attestation att = new Attestation();
        att.setUser(user);
        att.setReference(reference);
        att.setDateGeneration(LocalDateTime.now());
        att.setNiveau(Niveau.EXPERT);
        att.setProfil(user.getProfil());
        att.setDownloadedOnce(false);

        Attestation saved = attestationRepository.save(att);
        log.info("[ATTEST] Attestation SAVED — id={}, ref={}", saved.getId(), saved.getReference());
        return toDTO(saved);
    }

    public AttestationDTO markDownloaded(Long userId) {
        Attestation att = attestationRepository.findByUserId(userId)
            .orElseThrow(() -> new IllegalStateException("Attestation introuvable."));
        att.setDownloadedOnce(true);
        return toDTO(attestationRepository.save(att));
    }

    public AttestationDTO getByUserId(Long userId) {
        return attestationRepository.findByUserId(userId)
            .map(this::toDTO)
            .orElse(null);
    }

    private AttestationDTO toDTO(Attestation a) {
        AttestationDTO dto = new AttestationDTO();
        dto.setId(a.getId());
        dto.setReference(a.getReference());
        dto.setDateGeneration(a.getDateGeneration());
        dto.setNiveau(a.getNiveau() != null ? a.getNiveau().name() : "EXPERT");
        dto.setProfil(a.getProfil() != null ? a.getProfil().name() : "");
        dto.setDownloadedOnce(a.isDownloadedOnce());
        if (a.getUser() != null) {
            dto.setUserId(a.getUser().getId());
            dto.setUserName(a.getUser().getFullName());
        }
        return dto;
    }
}




