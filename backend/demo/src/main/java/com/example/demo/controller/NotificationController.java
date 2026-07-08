package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.NotificationDTO;
import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.NotificationService;

@RestController
@CrossOrigin(origins = "*")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(NotificationService notificationService,
                                  UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    // ══════════════════════════════════════════════════════════════
    // /api/notifications — notifications normales
    // ══════════════════════════════════════════════════════════════

    @GetMapping("/api/notifications")
    public ResponseEntity<List<NotificationDTO>> getMyNotifications() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(notificationService.getNotificationsForUser(userId));
    }

    @GetMapping("/api/notifications/unread-count")
    public ResponseEntity<Map<String, Long>> getUnreadCount() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        long count = notificationService.countUnread(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    @PostMapping("/api/notifications")
    public ResponseEntity<?> createNotification(@RequestBody Map<String, String> body) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();

        String icon    = body.getOrDefault("icon", "🔔");
        String message = body.getOrDefault("message", "");
        String type    = body.getOrDefault("type", "INFO");

        NotificationDTO dto = notificationService.createNotification(userId, icon, message, type);
        // dto peut être null si dédupliqué → retourner 200 quand même
        if (dto == null) return ResponseEntity.ok(Map.of("deduplicated", true));
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/api/notifications/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAsRead(id, userId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/api/notifications/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/api/notifications/{id}")
    public ResponseEntity<Void> deleteNotification(@PathVariable Long id) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.deleteNotification(id, userId);
        return ResponseEntity.ok().build();
    }

    /**
     * DELETE /api/notifications/all
     * Supprime toutes les notifications normales de l'utilisateur (hors PROG_STATE).
     * Utilisé au premier login après inscription pour repartir de zéro.
     */
    @DeleteMapping("/api/notifications/all")
    public ResponseEntity<Void> deleteAllNotifications() {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();
        notificationService.deleteAllNotifications(userId);
        return ResponseEntity.ok().build();
    }

    // ══════════════════════════════════════════════════════════════
    // /api/progression/{niveau} — état bonus/finalQuiz persisté
    // Utilise Notification(type=PROG_STATE) comme stockage
    // ══════════════════════════════════════════════════════════════

    /**
     * GET /api/progression/{niveau}
     * Retourne le JSON blob de l'état de progression (bonus, finalQuiz, etc.)
     */
    @GetMapping("/api/progression/{niveau}")
    public ResponseEntity<Map<String, Object>> getProgression(
            @PathVariable String niveau) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();

        String json = notificationService.getProgressionState(userId, niveau);

        // Parser le JSON blob et retourner comme Map
        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                    new com.fasterxml.jackson.databind.ObjectMapper();
            @SuppressWarnings("unchecked")
            Map<String, Object> state = mapper.readValue(json, Map.class);
            return ResponseEntity.ok(state);
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of());
        }
    }

    /**
     * POST /api/progression/{niveau}
     * Sauvegarde l'état de progression (bonus, finalQuiz, completedSessions, xp...)
     * Body: JSON avec tous les champs à persister
     */
    @PostMapping("/api/progression/{niveau}")
    public ResponseEntity<Map<String, Object>> saveProgression(
            @PathVariable String niveau,
            @RequestBody Map<String, Object> body) {
        Long userId = getCurrentUserId();
        if (userId == null) return ResponseEntity.status(401).build();

        try {
            com.fasterxml.jackson.databind.ObjectMapper mapper =
                    new com.fasterxml.jackson.databind.ObjectMapper();
            String json = mapper.writeValueAsString(body);
            notificationService.saveProgressionState(userId, niveau, json);
            return ResponseEntity.ok(Map.of("saved", true));
        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body(Map.of("error", e.getMessage()));
        }
    }

    // ── Helper ───────────────────────────────────────────────────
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