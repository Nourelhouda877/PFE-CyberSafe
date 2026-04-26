package com.example.demo.service;

import com.example.demo.dto.NotificationDTO;
import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // ── Get all notifications for a user ─────────────────────────
    public List<NotificationDTO> getNotificationsForUser(Long userId) {
        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .limit(20) // Max 20 notifications affichées
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ── Count unread ──────────────────────────────────────────────
    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndIsRead(userId, false);
    }

    // ── Create a notification ─────────────────────────────────────
    public NotificationDTO createNotification(Long userId, String icon,
                                              String message, String type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Notification n = new Notification(user, icon, message, type);
        Notification saved = notificationRepository.save(n);
        return toDTO(saved);
    }

    // ── Mark single notification as read ─────────────────────────
    public void markAsRead(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    // ── Mark all as read ─────────────────────────────────────────
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }

    // ── Delete a notification ─────────────────────────────────────
    public void deleteNotification(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                notificationRepository.delete(n);
            }
        });
    }

    // ── Helper: entity → DTO ──────────────────────────────────────
    private NotificationDTO toDTO(Notification n) {
        return new NotificationDTO(
                n.getId(),
                n.getIcon() != null ? n.getIcon() : "🔔",
                n.getMessage(),
                n.getType() != null ? n.getType() : "INFO",
                n.getIsRead(),
                n.getCreatedAt()
        );
    }
}