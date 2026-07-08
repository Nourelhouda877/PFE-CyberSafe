package com.example.demo.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "admin_logs")
public class AdminLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Action effectuée : CREATE_SESSION, UPDATE_COURS, DELETE_QUIZ, etc.
    @Column(nullable = false, length = 50)
    private String action;

    // Type de la ressource : SESSION, COURS, QUIZ, QUESTION, OPTION
    @Column(name = "resource_type", nullable = false, length = 30)
    private String resourceType;

    // ID de la ressource concernée (optionnel pour DELETE)
    @Column(name = "resource_id")
    private Long resourceId;

    // Titre/description lisible de la ressource (ex: titre de la session)
    @Column(name = "resource_title", length = 255)
    private String resourceTitle;

    // Email de l'admin qui a effectué l'action
    @Column(name = "admin_email", nullable = false, length = 255)
    private String adminEmail;

    // Date et heure de l'action
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    // Message affiché dans la notification (ex: "Nouvelle session ajoutée : Intro à Python")
    @Column(columnDefinition = "TEXT")
    private String notificationMessage;

    public AdminLog() {}

    public AdminLog(String action, String resourceType, Long resourceId,
                    String resourceTitle, String adminEmail, String notificationMessage) {
        this.action = action;
        this.resourceType = resourceType;
        this.resourceId = resourceId;
        this.resourceTitle = resourceTitle;
        this.adminEmail = adminEmail;
        this.notificationMessage = notificationMessage;
        this.createdAt = LocalDateTime.now();
    }

    // ── Getters & Setters ──────────────────────────────────────────
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getAction() { return action; }
    public void setAction(String action) { this.action = action; }

    public String getResourceType() { return resourceType; }
    public void setResourceType(String resourceType) { this.resourceType = resourceType; }

    public Long getResourceId() { return resourceId; }
    public void setResourceId(Long resourceId) { this.resourceId = resourceId; }

    public String getResourceTitle() { return resourceTitle; }
    public void setResourceTitle(String resourceTitle) { this.resourceTitle = resourceTitle; }

    public String getAdminEmail() { return adminEmail; }
    public void setAdminEmail(String adminEmail) { this.adminEmail = adminEmail; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getNotificationMessage() { return notificationMessage; }
    public void setNotificationMessage(String notificationMessage) { this.notificationMessage = notificationMessage; }
}