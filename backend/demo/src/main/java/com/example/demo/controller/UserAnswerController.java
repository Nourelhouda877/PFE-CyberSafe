package com.example.demo.controller;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.UserAnswer;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.UserAnswerService;

@RestController
@RequestMapping("/api/user-answers")
public class UserAnswerController {

    private final UserAnswerService userAnswerService;
    private final UserRepository userRepository;
    private final QuestionRepository questionRepository;

    public UserAnswerController(UserAnswerService userAnswerService,
                                UserRepository userRepository,
                                QuestionRepository questionRepository) {
        this.userAnswerService = userAnswerService;
        this.userRepository = userRepository;
        this.questionRepository = questionRepository;
    }

    /**
     * Parse robuste de dateAnswered — supporte tous les formats envoyés par le frontend :
     *   "2026-05-07T12:34:56.789Z"       (ProgressionService - avec Z)
     *   "2026-05-07T12:34:56.789"        (QuizService - sans Z)
     *   "2026-05-07T12:34:56.789+00:00"  (OffsetDateTime)
     */
    private LocalDateTime parseDateSafe(Object dateVal) {
        if (dateVal == null) return LocalDateTime.now();
        String s = dateVal.toString().trim();
        // 1) Essai avec OffsetDateTime (gère Z et +HH:MM)
        try {
            return OffsetDateTime.parse(s).toLocalDateTime();
        } catch (DateTimeParseException ignored) {}
        // 2) Enlever le Z et parser comme LocalDateTime
        try {
            return LocalDateTime.parse(s.replace("Z", ""));
        } catch (DateTimeParseException ignored) {}
        // 3) Formatter explicite avec millisecondes
        try {
            return LocalDateTime.parse(s.replace("Z", ""),
                DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS"));
        } catch (DateTimeParseException ignored) {}
        // 4) Fallback : maintenant
        System.err.println("[UserAnswerController] dateAnswered non parseable: " + s);
        return LocalDateTime.now();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> saveAnswer(@RequestBody Map<String, Object> body) {

        UserAnswer answer = new UserAnswer();

        // ── Résolution User ──────────────────────────────────────────
        try {
            Object userObj = body.get("user");
            if (userObj instanceof Map) {
                Object idVal = ((Map<?, ?>) userObj).get("id");
                if (idVal != null) {
                    Long userId = Long.valueOf(idVal.toString());
                    userRepository.findById(userId).ifPresent(u -> {
                        answer.setUser(u);
                        System.out.println("[UserAnswerController] ✅ user_id=" + u.getId());
                    });
                }
            }
        } catch (Exception e) {
            System.err.println("[UserAnswerController] user error: " + e.getMessage());
        }

        // ── Résolution Question (optionnel) ──────────────────────────
        try {
            Object qObj = body.get("question");
            if (qObj instanceof Map) {
                Object idVal = ((Map<?, ?>) qObj).get("id");
                if (idVal != null) {
                    Long qId = Long.valueOf(idVal.toString());
                    questionRepository.findById(qId).ifPresent(q -> {
                        answer.setQuestion(q);
                    });
                }
            }
        } catch (Exception e) {
            System.err.println("[UserAnswerController] question error: " + e.getMessage());
        }

        // ── Champs simples ───────────────────────────────────────────
        if (body.get("selectedOption") != null)
            answer.setSelectedOption(body.get("selectedOption").toString());
        if (body.get("isCorrect") != null)
            answer.setIsCorrect(Boolean.valueOf(body.get("isCorrect").toString()));
        if (body.get("competenceType") != null)
            answer.setCompetenceType(body.get("competenceType").toString());

        // ── Date robuste ─────────────────────────────────────────────
        answer.setDateAnswered(parseDateSafe(body.get("dateAnswered")));

        // ── Sauvegarde ───────────────────────────────────────────────
        UserAnswer saved = userAnswerService.saveAnswerNoDuplicate(answer);

        System.out.println("[UserAnswerController] ✅ saved id=" + saved.getId()
            + " user_id=" + (saved.getUser() != null ? saved.getUser().getId() : "NULL ❌"));

        // ✅ Retourne Map simple → pas de boucle circulaire Jackson
        return ResponseEntity.ok(Map.of(
            "id",             saved.getId() != null ? saved.getId() : 0L,
            "isCorrect",      saved.getIsCorrect() != null ? saved.getIsCorrect() : false,
            "selectedOption", saved.getSelectedOption() != null ? saved.getSelectedOption() : "",
            "competenceType", saved.getCompetenceType() != null ? saved.getCompetenceType() : "",
            "userId",         saved.getUser() != null ? saved.getUser().getId() : 0L,
            "questionId",     saved.getQuestion() != null ? saved.getQuestion().getId() : 0L
        ));
    }

    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkAnswer(
            @RequestParam Long userId,
            @RequestParam Long questionId) {
        return userAnswerService.getAnswerByUserAndQuestion(userId, questionId)
                .map(ua -> ResponseEntity.ok(Map.<String, Object>of(
                        "answered", true,
                        "isCorrect", Boolean.TRUE.equals(ua.getIsCorrect()),
                        "selectedOption", ua.getSelectedOption() != null ? ua.getSelectedOption() : ""
                )))
                .orElse(ResponseEntity.ok(Map.of("answered", false)));
    }

    @GetMapping("/user/{userId}/questions")
    public ResponseEntity<List<UserAnswer>> getAnsweredQuestionIds(@PathVariable Long userId) {
        return ResponseEntity.ok(userAnswerService.getAnswersByUser(userId));
    }

    @GetMapping("/user/{userId}")
    public List<UserAnswer> getAnswersByUser(@PathVariable Long userId) {
        return userAnswerService.getAnswersByUser(userId);
    }

    /**
     * ✅ Retourne les titres des cours consultés par un utilisateur.
     * Les consultations sont stockées dans user_answer avec selectedOption = "CONSULTATION|<courseTitle>".
     * Utilisé par le frontend (DashboardProDebutant, etc.) pour restaurer la progression au rechargement.
     */
    @GetMapping("/consultations/{userId}")
    public ResponseEntity<Map<String, Object>> getConsultedCourses(@PathVariable Long userId) {
        try {
            List<String> titles = userAnswerService.getConsultedCourseTitlesByUser(userId);
            System.out.println("[UserAnswerController] ✅ consultations userId=" + userId + " → " + titles.size() + " cours");
            return ResponseEntity.ok(Map.of("consultedCourseTitles", titles));
        } catch (Exception e) {
            System.err.println("[UserAnswerController] ❌ consultations error: " + e.getMessage());
            return ResponseEntity.ok(Map.of("consultedCourseTitles", List.of()));
        }
    }

    @DeleteMapping("/{id}")
    public void deleteAnswer(@PathVariable Long id) {
        userAnswerService.deleteAnswer(id);
    }
}


