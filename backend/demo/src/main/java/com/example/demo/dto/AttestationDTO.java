package com.example.demo.dto;

import java.time.LocalDateTime;

public class AttestationDTO {

    private Long id;
    private String reference;
    private LocalDateTime dateGeneration;
    private String niveau;
    private String profil;
    private boolean downloadedOnce;
    private Long userId;
    private String userName;        // nom complet de l'utilisateur

    public AttestationDTO() {}

    // ===== Getters & Setters =====
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }

    public LocalDateTime getDateGeneration() { return dateGeneration; }
    public void setDateGeneration(LocalDateTime dateGeneration) { this.dateGeneration = dateGeneration; }

    public String getNiveau() { return niveau; }
    public void setNiveau(String niveau) { this.niveau = niveau; }

    public String getProfil() { return profil; }
    public void setProfil(String profil) { this.profil = profil; }

    public boolean isDownloadedOnce() { return downloadedOnce; }
    public void setDownloadedOnce(boolean downloadedOnce) { this.downloadedOnce = downloadedOnce; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
}
