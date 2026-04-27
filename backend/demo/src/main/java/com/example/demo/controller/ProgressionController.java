package com.example.demo.controller;

import java.util.*;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.example.demo.entity.*;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.payload.ApiResponse;
import com.example.demo.repository.*;

@RestController
@RequestMapping("/api/sessions")
public class ProgressionController {

    private final SessionRepository      sessionRepository;
    private final UserRepository         userRepository;
    private final UserAnswerRepository   userAnswerRepository;
    private final ScoreRepository        scoreRepository;
    private final NotificationRepository notificationRepository;

    public ProgressionController(SessionRepository sessionRepository,
                                  UserRepository userRepository,
                                  UserAnswerRepository userAnswerRepository,
                                  ScoreRepository scoreRepository,
                                  NotificationRepository notificationRepository) {
        this.sessionRepository    = sessionRepository;
        this.userRepository       = userRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.scoreRepository      = scoreRepository;
        this.notificationRepository = notificationRepository;
    }

    // ── POST /api/sessions/{id}/enroll — juste "ouvrir" une session ──
    @PostMapping("/{sessionId}/enroll")
    public ResponseEntity<?> enrollSession(@PathVariable Long sessionId,
                                            Authentication auth) {
        User user = getUser(auth);
        if (user == null) return ResponseEntity.status(401)
                .body(new ApiResponse(false, "Non authentifié"));

        Session session = sessionRepository.findById(sessionId).orElse(null);
        if (session == null) return ResponseEntity.status(404)
                .body(new ApiResponse(false, "Session non trouvée"));

        // Ajouter à user_sessions (inscription, pas complétion)
        if (session.getUsers() == null || !session.getUsers().contains(user)) {
            if (session.getUsers() != null) {
                session.getUsers().add(user);
                sessionRepository.save(session);
            }
        }
        return ResponseEntity.ok(new ApiResponse(true, "Inscription enregistrée"));
    }

    // ── GET /api/sessions/my — reconstruction progression réelle ──
    @GetMapping("/my")
    public ResponseEntity<?> getMySessions(Authentication auth) {
        User user = getUser(auth);
        if (user == null) return ResponseEntity.status(401)
                .body(new ApiResponse(false, "Non authentifié"));

        Long uid    = user.getId();
        Niveau niv  = user.getNiveau()  != null ? user.getNiveau()  : Niveau.DEBUTANT;
        Profil prof = user.getProfil()  != null ? user.getProfil()  : Profil.ENFANT;

        // ── 1. Sessions VRAIMENT complétées = user a un Score sur le quiz de session ──
        List<Long> completedSessionIds;
        try {
            completedSessionIds = scoreRepository.findCompletedSessionIdsByUserId(uid);
        } catch (Exception e) {
            completedSessionIds = Collections.emptyList();
        }

        // ── 2. Cours complétés = user a répondu au quiz d'un cours ──
        List<Long> completedCoursIds;
        try {
            completedCoursIds = userAnswerRepository.findCompletedCoursIdsByUserId(uid);
        } catch (Exception e) {
            completedCoursIds = Collections.emptyList();
        }

        // ── 3. XP total depuis les cours complétés ──
        Integer xp = 0;
        try {
            Integer dbXp = userAnswerRepository.findTotalXpByUserId(uid);
            if (dbXp != null) xp = dbXp;
        } catch (Exception e) { /* ignore */ }

        // ── 4. Quiz final ──
        Map<String, Object> finalQuiz = new HashMap<>();
        try {
            List<Score> finals = scoreRepository.findFinalQuizScores(uid, niv, prof);
            if (!finals.isEmpty()) {
                Score best = finals.get(0);
                finalQuiz.put("done",  true);
                finalQuiz.put("score", best.getScore() != null ? best.getScore().intValue() : 0);
            }
        } catch (Exception e) { /* ignore */ }

        // ── 5. Notifications ──
        List<Map<String, Object>> notifs = new ArrayList<>();
        try {
            notificationRepository.findByUserIdOrderByCreatedAtDesc(uid)
                    .stream().limit(10).forEach(n -> {
                        Map<String, Object> m = new LinkedHashMap<>();
                        m.put("id",   n.getId());
                        m.put("icon", n.getIcon());
                        m.put("text", n.getMessage());
                        m.put("time", n.getCreatedAt() != null
                                ? n.getCreatedAt().toString() : "");
                        m.put("read", Boolean.TRUE.equals(n.getIsRead()));
                        notifs.add(m);
                    });
        } catch (Exception e) { /* ignore */ }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("userId",             uid);
        response.put("completedSessionIds",completedSessionIds); // ← vrai complétées
        response.put("completedCoursIds",  completedCoursIds);
        response.put("xp",                 xp);
        response.put("finalQuiz",          finalQuiz);
        response.put("notifications",      notifs);

        return ResponseEntity.ok(response);
    }

    private User getUser(Authentication auth) {
        if (auth == null || auth.getName() == null) return null;
        return userRepository.findByEmail(auth.getName()).orElse(null);
    }
}