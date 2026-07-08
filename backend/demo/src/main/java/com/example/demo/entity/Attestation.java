package com.example.demo.entity;

import java.time.LocalDateTime;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "attestations")
@JsonIgnoreProperties(ignoreUnknown = true)
public class Attestation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String reference;           // code unique ex: CERT-2026-001

    private LocalDateTime dateGeneration;

    @Enumerated(EnumType.STRING)
    private Niveau niveau;              // EXPERT

    @Enumerated(EnumType.STRING)
    private Profil profil;              // ENFANT / PROFESSIONNEL

    private String pdfUrl;              // chemin ou fichier généré (optionnel)

    private boolean downloadedOnce;     // true = a déjà téléchargé

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    public Attestation() {}

    // ===== Getters & Setters =====
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public LocalDateTime getDateGeneration() { return dateGeneration; }
    public void setDateGeneration(LocalDateTime dateGeneration) { this.dateGeneration = dateGeneration; }

    public Niveau getNiveau() { return niveau; }
    public void setNiveau(Niveau niveau) { this.niveau = niveau; }

    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }

    public String getPdfUrl() { return pdfUrl; }
    public void setPdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; }

    public boolean isDownloadedOnce() { return downloadedOnce; }
    public void setDownloadedOnce(boolean downloadedOnce) { this.downloadedOnce = downloadedOnce; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}
