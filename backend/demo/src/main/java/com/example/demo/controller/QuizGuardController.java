package com.example.demo.controller;

import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;

/**
 * Endpoint appelé automatiquement par le frontend
 * quand une violation est détectée durant le quiz final :
 *   - changement d'onglet / minimisation
 *   - navigation hors de la page
 *   - ouverture du chatbot
 *
 * POST /api/users/auto-block
 * Body : { "reason": "TAB_SWITCH" | "VISIBILITY_HIDDEN" | "CHATBOT_OPEN" }
 *
 * Le user est bloqué avec actif=false et blockedUntil=null
 * (durée décidée ensuite par l'admin via /api/admin/users/{id}/block)
 */
@RestController
@RequestMapping("/api/users")
public class QuizGuardController {

    private final UserRepository userRepository;

    public QuizGuardController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @PostMapping("/auto-block")
    public ResponseEntity<Map<String, Object>> autoBlock(
            @RequestBody(required = false) Map<String, String> body) {

        // ── Récupérer l'utilisateur connecté ──────────────────────
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()
                || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(401).body(Map.of("error", "Non authentifié"));
        }

        User user = userRepository.findByEmail(auth.getName()).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404).body(Map.of("error", "Utilisateur introuvable"));
        }

        // ── Bloquer immédiatement en préservant le niveau ─────────────────────
        String reason = body != null ? body.getOrDefault("reason", "QUIZ_VIOLATION") : "QUIZ_VIOLATION";

        // ✅ Sauvegarder le niveau actuel avant le blocage (pour restauration par l'admin)
        if (user.getNiveau() != null) {
            user.setNiveauAvantBlocage(user.getNiveau());
        }

        user.setActif(false);
        user.setBlockedUntil(null);   // null = jusqu'à décision admin
        // ✅ NE PAS mettre niveau à null — il est conservé et sauvegardé dans niveauAvantBlocage
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
            "blocked",   true,
            "userId",    user.getId(),
            "email",     user.getEmail(),
            "reason",    reason,
            "blockedAt", LocalDateTime.now().toString(),
            "message",   "Compte suspendu automatiquement suite à une violation durant le quiz final."
        ));
    }
}