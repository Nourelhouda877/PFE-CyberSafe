package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.AdminLog;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.example.demo.repository.AdminLogRepository;
import com.example.demo.repository.UserRepository;

@Service
public class AdminLogService {

    private final AdminLogRepository adminLogRepository;
    private final UserRepository userRepository;

    /**
     * ✅ On passe par NotificationService (et non notificationRepository directement)
     * pour bénéficier du nettoyage automatique (max 10 par user) et de la déduplication.
     * @Lazy évite la dépendance circulaire éventuelle.
     */
    private final NotificationService notificationService;

    private static final Map<String, String> ACTION_ICONS = Map.of(
        "CREATE", "✨",
        "UPDATE", "✏️",
        "DELETE", "🗑️"
    );

    private static final Map<String, String> RESOURCE_LABELS = Map.of(
        "SESSION",  "une session",
        "COURS",    "un cours",
        "QUIZ",     "un quiz",
        "QUESTION", "une question",
        "OPTION",   "une option"
    );

    /**
     * ✅ RÈGLE : CREATE et UPDATE sur SESSION, COURS, QUIZ, QUESTION génèrent une notif user.
     * DELETE → log admin uniquement, aucune notif user.
     * OPTION → jamais de notif user (détail interne).
     */
    private static final Set<String> NOTIFIABLE_RESOURCES = Set.of("SESSION", "COURS", "QUIZ", "QUESTION");
    private static final Set<String> NOTIFIABLE_ACTIONS   = Set.of("CREATE", "UPDATE");

    public AdminLogService(AdminLogRepository adminLogRepository,
                           UserRepository userRepository,
                           @Lazy NotificationService notificationService) {
        this.adminLogRepository   = adminLogRepository;
        this.userRepository       = userRepository;
        this.notificationService  = notificationService;
    }

    /** Surcharge sans filtre niveau/profil — pour les cas où on n'a pas le contexte (DELETE). */
    @Transactional
    public AdminLog logAndNotify(String action, String resourceType,
                                 Long resourceId, String resourceTitle,
                                 String adminEmail) {
        return logAndNotify(action, resourceType, resourceId, resourceTitle, adminEmail, null, null);
    }

    /**
     * Enregistre le log admin ET, si applicable, notifie les users ciblés.
     *
     * ✅ CORRECTION PRINCIPALE : on passe désormais par NotificationService.createNotification()
     * qui gère automatiquement :
     *   - le nettoyage (garde max 10 notifs par user, supprime les plus vieilles)
     *   - la déduplication (même message dans la dernière heure → ignoré)
     *   - la notif admin arrive donc TOUJOURS dans les 10 premières, visible par le user
     *
     * Seul CREATE SESSION ou CREATE COURS déclenche une notification user.
     * UPDATE, DELETE et QUIZ/QUESTION/OPTION → log uniquement.
     */
    @Transactional
    public AdminLog logAndNotify(String action, String resourceType,
                                 Long resourceId, String resourceTitle,
                                 String adminEmail,
                                 Niveau targetNiveau, Profil targetProfil) {

        // 1. Construire le message
        String icon = ACTION_ICONS.getOrDefault(action, "📢");
        String resourceLabel = RESOURCE_LABELS.getOrDefault(resourceType, resourceType.toLowerCase());
        String message = buildMessage(action, resourceLabel, resourceTitle);

        // 2. Enregistrer le log admin (toujours, quelle que soit l'action)
        AdminLog log = new AdminLog(action, resourceType, resourceId,
                                    resourceTitle, adminEmail, message);
        AdminLog saved = adminLogRepository.save(log);

        // 3. Notifier les users UNIQUEMENT pour CREATE/UPDATE SESSION/COURS/QUIZ/QUESTION
        boolean shouldNotify = NOTIFIABLE_ACTIONS.contains(action)
                && NOTIFIABLE_RESOURCES.contains(resourceType);

        if (!shouldNotify) {
            return saved; // DELETE / OPTION → log seulement
        }

        // 4. Cibler les users selon le profil de la session concernée
        List<User> users;
        if (targetProfil != null) {
            // Utilise la query optimisée : actifs, non-admins, du bon profil
            users = userRepository.findActiveByProfil(targetProfil);
        } else {
            // Fallback : tous les users actifs non-admins
            users = userRepository.findAll().stream()
                    .filter(u -> u.getRole() != Role.ADMIN && Boolean.TRUE.equals(u.getActif()))
                    .collect(java.util.stream.Collectors.toList());
        }

        // 5. Envoyer la notif via NotificationService (qui gère le nettoyage auto)
        for (User user : users) {
            notificationService.createNotification(user.getId(), icon, message, "ADMIN_CONTENT");
        }

        return saved;
    }

    // ── Lecture des logs ──────────────────────────────────────────

    public List<AdminLog> getAllLogs() {
        return adminLogRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<AdminLog> getRecentLogs(int limit) {
        return adminLogRepository.findRecentLogs(PageRequest.of(0, limit));
    }

    public List<AdminLog> getLogsByResourceType(String resourceType) {
        return adminLogRepository.findByResourceTypeOrderByCreatedAtDesc(resourceType);
    }

    public List<AdminLog> getLogsSince(int daysAgo) {
        LocalDateTime since = LocalDateTime.now().minusDays(daysAgo);
        return adminLogRepository.findSince(since);
    }

    public Map<String, Object> getStats() {
        List<Object[]> byType   = adminLogRepository.countByResourceType();
        List<Object[]> byAction = adminLogRepository.countByAction();
        long total = adminLogRepository.count();
        return Map.of("total", total, "byType", byType, "byAction", byAction);
    }

    // ── Helper ────────────────────────────────────────────────────
    private String buildMessage(String action, String resourceLabel, String resourceTitle) {
        return switch (action) {
            case "CREATE" -> "🆕 Nouveau contenu ajouté : " + resourceLabel +
                             (resourceTitle != null && !resourceTitle.isBlank()
                                 ? " « " + resourceTitle + " »" : "");
            case "UPDATE" -> "✏️ Contenu mis à jour : " + resourceLabel +
                             (resourceTitle != null && !resourceTitle.isBlank()
                                 ? " « " + resourceTitle + " »" : "");
            case "DELETE" -> "🗑️ Contenu supprimé : " + resourceLabel +
                             (resourceTitle != null && !resourceTitle.isBlank()
                                 ? " « " + resourceTitle + " »" : "");
            default -> "📢 Action admin sur " + resourceLabel;
        };
    }
}

