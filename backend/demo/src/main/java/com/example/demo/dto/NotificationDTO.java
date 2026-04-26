package com.example.demo.dto;

import java.time.LocalDateTime;

public class NotificationDTO {

    private Long id;
    private String icon;
    private String message;
    private String type;
    private Boolean isRead;
    private LocalDateTime createdAt;

    public NotificationDTO(Long id, String icon, String message,
                           String type, Boolean isRead, LocalDateTime createdAt) {
        this.id = id;
        this.icon = icon;
        this.message = message;
        this.type = type;
        this.isRead = isRead;
        this.createdAt = createdAt;
    }

    public Long getId()                 { return id; }
    public String getIcon()             { return icon; }
    public String getMessage()          { return message; }
    public String getType()             { return type; }
    public Boolean getIsRead()          { return isRead; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}