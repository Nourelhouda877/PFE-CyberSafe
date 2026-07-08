package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.NotificationDTO;
import com.example.demo.entity.Notification;
import com.example.demo.entity.User;
import com.example.demo.repository.NotificationRepository;
import com.example.demo.repository.UserRepository;

@Service
public class NotificationService {

    // MAX_NOTIFICATIONS supprimé — toutes les notifications sont affichées
    private static final int DEDUP_MINUTES = 60;     // fenêtre de déduplication (1h)

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // ── Get notifications (normales uniquement, TOUTES) ───────────
    public List<NotificationDTO> getNotificationsForUser(Long userId) {
        return notificationRepository
                .findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // ── Compte non-lus (réel, sans plafond) ─────────────────────
    public long countUnread(Long userId) {
        return notificationRepository.countByUserIdAndIsRead(userId, false);
    }

    // ── Créer notification avec déduplication + nettoyage auto ────
    @Transactional
    public NotificationDTO createNotification(Long userId, String icon,
                                              String message, String type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Déduplication: si même message dans la dernière heure → ignorer
        LocalDateTime since = LocalDateTime.now().minusMinutes(DEDUP_MINUTES);
        long recentCount = notificationRepository
                .countRecentByUserIdAndMessage(userId, message, since);
        if (recentCount > 0) {
            // Retourner la plus récente existante
            List<NotificationDTO> existing = getNotificationsForUser(userId);
            return existing.stream()
                    .filter(n -> n.getMessage().equals(message))
                    .findFirst()
                    .orElse(null);
        }

        // Pas de nettoyage automatique — toutes les notifications sont conservées
        Notification n = new Notification(user, icon, message, type);
        Notification saved = notificationRepository.save(n);
        return toDTO(saved);
    }

    // ── Marquer comme lu ─────────────────────────────────────────
    public void markAsRead(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                n.setIsRead(true);
                notificationRepository.save(n);
            }
        });
    }

    // ── Marquer tout comme lu ────────────────────────────────────
    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsReadByUserId(userId);
    }

    // ── Supprimer ────────────────────────────────────────────────
    public void deleteNotification(Long notificationId, Long userId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            if (n.getUser().getId().equals(userId)) {
                notificationRepository.delete(n);
            }
        });
    }

    // ── Supprimer TOUTES les notifications normales d'un user ─────
    @Transactional
    public void deleteAllNotifications(Long userId) {
        notificationRepository.deleteAllNormalByUserId(userId);
    }

    // ── GET état progression d'un niveau ─────────────────────────
    // Retourne le JSON blob stocké dans message, ou "{}" si inexistant
    public String getProgressionState(Long userId, String niveau) {
        Optional<Notification> opt = notificationRepository
                .findProgressionState(userId, niveau.toUpperCase());
        return opt.map(Notification::getMessage).orElse("{}");
    }

    // ── SAVE état progression d'un niveau ────────────────────────
    // Upsert: crée ou met à jour la notification PROG_STATE pour ce niveau
    @Transactional
    public void saveProgressionState(Long userId, String niveau, String jsonState) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        String niv = niveau.toUpperCase();

        Optional<Notification> existing = notificationRepository
                .findProgressionState(userId, niv);

        Notification n = existing.orElseGet(() -> {
            Notification newN = new Notification();
            newN.setUser(user);
            newN.setIcon(niv);       // icon = niveau pour retrouver facilement
            newN.setType("PROG_STATE");
            newN.setIsRead(true);    // jamais affiché
            return newN;
        });
        n.setMessage(jsonState);     // message = JSON blob
        n.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(n);
    }

    // ── Helper ──────────────────────────────────────────────────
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