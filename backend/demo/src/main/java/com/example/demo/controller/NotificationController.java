package com.example.demo.controller;

import com.example.demo.dto.NotificationDTO;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(NotificationService notificationService,
                                  UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // ── GET /api/notifications — liste toutes les notifications ──
    @GetMapping
    public ResponseEntity<List<NotificationDTO>> getMyNotifications() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(notificationService.getNotificationsForUser(userId));
    }

    // ── GET /api/notifications/unread-count ──────────────────────
    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        long count = notificationService.countUnread(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    // ── POST /api/notifications — créer une notification ─────────
    @PostMapping
    public ResponseEntity<NotificationDTO> createNotification(
            @RequestBody Map<String, String> body) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();

        String icon    = body.getOrDefault("icon", "🔔");
        String message = body.getOrDefault("message", "");
        String type    = body.getOrDefault("type", "INFO");

        NotificationDTO dto = notificationService.createNotification(userId, icon, message, type);
        return ResponseEntity.ok(dto);
    }

    // ── PUT /api/notifications/{id}/read — marquer comme lu ──────
    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAsRead(id, userId);
        return ResponseEntity.ok().build();
    }

    // ── PUT /api/notifications/read-all — tout marquer comme lu ──
    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    // ── DELETE /api/notifications/{id} ───────────────────────────
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.deleteNotification(id, userId);
        return ResponseEntity.ok().build();
    }

    // ── Helper: get current user id from JWT ─────────────────────
    private Long getCurrentUserId() {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated()) return null;
            String email = auth.getName();
            return userRepository.findByEmail(email)
                    .map(User::getId)
                    .orElse(null);
        } catch (Exception e) {
            return null;
        }
    }
}