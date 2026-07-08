package com.example.demo.controller;

import java.time.LocalDateTime;
import java.time.OffsetDateTime;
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

import com.example.demo.entity.Score;
import com.example.demo.repository.QuizRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.ScoreService;

@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    private final ScoreService scoreService;
    private final UserRepository userRepository;
    private final QuizRepository quizRepository;

    public ScoreController(ScoreService scoreService,
                           UserRepository userRepository,
                           QuizRepository quizRepository) {
        this.scoreService = scoreService;
        this.userRepository = userRepository;
        this.quizRepository = quizRepository;
    }

    /**
     * POST /api/scores
     *
     * ✅ FIX IDENTIQUE à UserAnswerController :
     * - Accepte Map<String,Object> pour éviter les problèmes de désérialisation JPA
     * - Charge User et Quiz depuis la BDD via repositories → FKs jamais NULL
     * - Retourne Map<String,Object> → pas de boucle circulaire Jackson
     *
     * Payload attendu du frontend :
     * {
     *   "user":        { "id": 113 },
     *   "quiz":        { "id": 5 },      ← optionnel
     *   "score":       75.0,
     *   "datePassage": "2026-05-07T12:34:56.789Z",
     *   "label":       "Quiz Final...",   ← optionnel
     *   "sessionId":   201               ← optionnel
     * }
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createScore(@RequestBody Map<String, Object> body) {

        System.out.println("[ScoreController] POST body: " + body);

        Score score = new Score();

        // ── Résolution User ──────────────────────────────────────────
        try {
            Object userObj = body.get("user");
            if (userObj instanceof Map) {
                Object idVal = ((Map<?, ?>) userObj).get("id");
                if (idVal != null) {
                    Long userId = Long.valueOf(idVal.toString());
                    userRepository.findById(userId).ifPresent(u -> {
                        score.setUser(u);
                        System.out.println("[ScoreController] ✅ user_id=" + u.getId());
                    });
                }
            }
        } catch (Exception e) {
            System.err.println("[ScoreController] user error: " + e.getMessage());
        }

        // ── Résolution Quiz (optionnel) ──────────────────────────────
        try {
            Object quizObj = body.get("quiz");
            if (quizObj instanceof Map) {
                Object idVal = ((Map<?, ?>) quizObj).get("id");
                if (idVal != null) {
                    Long quizId = Long.valueOf(idVal.toString());
                    quizRepository.findById(quizId).ifPresent(q -> {
                        score.setQuiz(q);
                        System.out.println("[ScoreController] ✅ quiz_id=" + q.getId());
                    });
                }
            }
        } catch (Exception e) {
            System.err.println("[ScoreController] quiz error: " + e.getMessage());
        }

        // ── Score value ──────────────────────────────────────────────
        try {
            Object scoreVal = body.get("score");
            if (scoreVal != null)
                score.setScore(Double.valueOf(scoreVal.toString()));
        } catch (Exception e) {
            System.err.println("[ScoreController] score error: " + e.getMessage());
        }

        // ── Label (optionnel) ────────────────────────────────────────
        if (body.get("label") != null)
            score.setLabel(body.get("label").toString());

        // ── SessionId (optionnel) ────────────────────────────────────
        try {
            Object sessVal = body.get("sessionId");
            if (sessVal != null)
                score.setSessionId(Long.valueOf(sessVal.toString()));
        } catch (Exception ignored) {}

        // ── DatePassage robuste ──────────────────────────────────────
        score.setDatePassage(parseDateSafe(body.get("datePassage")));

        // ── Sauvegarde ───────────────────────────────────────────────
        Score saved;
        if (score.getLabel() != null && score.getLabel().contains("Quiz Final")) {
            saved = scoreService.createScoreIfBetter(score);
        } else {
            saved = scoreService.createScore(score);
        }

        System.out.println("[ScoreController] ✅ saved id=" + saved.getId()
            + " user_id=" + (saved.getUser() != null ? saved.getUser().getId() : "NULL ❌")
            + " quiz_id=" + (saved.getQuiz() != null ? saved.getQuiz().getId() : "NULL"));

        // ✅ Retourne Map simple → zéro boucle circulaire Jackson
        return ResponseEntity.ok(Map.of(
            "id",          saved.getId() != null ? saved.getId() : 0L,
            "score",       saved.getScore() != null ? saved.getScore() : 0.0,
            "userId",      saved.getUser() != null ? saved.getUser().getId() : 0L,
            "quizId",      saved.getQuiz() != null ? saved.getQuiz().getId() : 0L,
            "label",       saved.getLabel() != null ? saved.getLabel() : "",
            "sessionId",   saved.getSessionId() != null ? saved.getSessionId() : 0L
        ));
    }

    @GetMapping("/{id}")
    public Score getScore(@PathVariable Long id) {
        return scoreService.getScore(id);
    }

    @GetMapping
    public List<Score> getAllScores(@RequestParam(required = false) Long userId) {
        if (userId != null) return scoreService.getScoresByUserId(userId);
        return scoreService.getAllScores();
    }

    @GetMapping("/user/{userId}")
    public List<Score> getScoresByUser(@PathVariable Long userId) {
        return scoreService.getScoresByUserId(userId);
    }

    @GetMapping("/final-quiz-done")
    public ResponseEntity<?> isFinalQuizDone(
            @RequestParam Long userId,
            @RequestParam String label) {
        boolean done = scoreService.finalQuizAlreadyDone(userId, label);
        return ResponseEntity.ok(Map.of("done", done));
    }

    @GetMapping("/completed-sessions")
    public ResponseEntity<?> getCompletedSessions(@RequestParam Long userId) {
        List<Long> ids = scoreService.getCompletedSessionIds(userId);
        return ResponseEntity.ok(ids);
    }

    @DeleteMapping("/{id}")
    public void deleteScore(@PathVariable Long id) {
        scoreService.deleteScore(id);
    }

    // ── Parse robuste de date ISO ────────────────────────────────────
    private LocalDateTime parseDateSafe(Object dateVal) {
        if (dateVal == null) return LocalDateTime.now();
        String s = dateVal.toString().trim();
        try { return OffsetDateTime.parse(s).toLocalDateTime(); }
        catch (DateTimeParseException ignored) {}
        try { return LocalDateTime.parse(s.replace("Z", "")); }
        catch (DateTimeParseException ignored) {}
        try { return LocalDateTime.parse(s.replace("Z", ""),
                java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss.SSS")); }
        catch (DateTimeParseException ignored) {}
        return LocalDateTime.now();
    }
}

