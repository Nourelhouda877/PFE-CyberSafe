package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.payload.ApiResponse;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserRepository;

/**
 * Endpoints pour gérer la progression des utilisateurs :
 * - Inscription à une session (table user_sessions)
 * - Récupération des sessions de l'utilisateur
 */
@RestController
@RequestMapping("/api/sessions")
public class ProgressionController {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;

    public ProgressionController(SessionRepository sessionRepository,
                                  UserRepository userRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository    = userRepository;
    }

    /**
     * POST /api/sessions/{sessionId}/enroll
     * Inscrit l'utilisateur connecté à une session (table user_sessions).
     * Si déjà inscrit, retourne 200 sans erreur.
     */
    @PostMapping("/{sessionId}/enroll")
    public ResponseEntity<?> enrollSession(
            @PathVariable Long sessionId,
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401)
                    .body(new ApiResponse(false, "Non authentifié"));
        }

        // Récupérer l'utilisateur connecté
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElse(null);
        if (user == null) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse(false, "Utilisateur non trouvé"));
        }

        // Récupérer la session
        Session session = sessionRepository.findById(sessionId)
                .orElse(null);
        if (session == null) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse(false, "Session non trouvée"));
        }

        // Ajouter l'utilisateur à la session (si pas déjà dedans)
        if (session.getUsers() == null || !session.getUsers().contains(user)) {
            if (session.getUsers() != null) {
                session.getUsers().add(user);
                sessionRepository.save(session);
            }
        }

        return ResponseEntity.ok(
                new ApiResponse(true, "Inscription à la session " + session.getTitle() + " enregistrée"));
    }

    /**
     * GET /api/sessions/my
     * Retourne les sessions auxquelles l'utilisateur connecté est inscrit.
     */
    @GetMapping("/my")
    public ResponseEntity<?> getMySessions(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401)
                    .body(new ApiResponse(false, "Non authentifié"));
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) {
            return ResponseEntity.status(404)
                    .body(new ApiResponse(false, "Utilisateur non trouvé"));
        }

        // Récupère les IDs des sessions où l'utilisateur est inscrit
        List<Long> sessionIds = user.getSessions() != null
                ? user.getSessions().stream().map(s -> s.getId()).toList()
                : List.of();

        return ResponseEntity.ok(Map.of(
                "userId", user.getId(),
                "enrolledSessionIds", sessionIds
        ));
    }
}