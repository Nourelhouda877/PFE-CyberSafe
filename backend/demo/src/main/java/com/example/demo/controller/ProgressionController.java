package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Session;
import com.example.demo.entity.User;
import com.example.demo.entity.UserAnswer;
import com.example.demo.enums.Niveau;
import com.example.demo.payload.ApiResponse;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;
import com.example.demo.service.ProLevelProgressionService;
import com.example.demo.service.UserAnswerService;

@RestController
@RequestMapping("/api/sessions")
public class ProgressionController {

    private final SessionRepository sessionRepository;
    private final UserRepository userRepository;
    private final ProLevelProgressionService progressionService;
    private final UserAnswerService userAnswerService;
    private final QuestionRepository questionRepository;
    private final JwtUtil jwtUtil;
    private final ScoreRepository scoreRepository; // ✅ Ajout

    public ProgressionController(
            SessionRepository sessionRepository,
            UserRepository userRepository,
            ProLevelProgressionService progressionService,
            UserAnswerService userAnswerService,
            QuestionRepository questionRepository,
            JwtUtil jwtUtil,
            ScoreRepository scoreRepository) {
        this.sessionRepository = sessionRepository;
        this.userRepository = userRepository;
        this.progressionService = progressionService;
        this.userAnswerService = userAnswerService;
        this.questionRepository = questionRepository;
        this.jwtUtil = jwtUtil;
        this.scoreRepository = scoreRepository;
    }

    /**
     * POST /api/sessions/{sessionId}/enroll
     */
    @PostMapping("/{sessionId}/enroll")
    public ResponseEntity<?> enrollSession(
            @PathVariable Long sessionId,
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        Session session = sessionRepository.findById(sessionId).orElse(null);
        if (session == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Session non trouvée"));

        if (!session.getUsers().contains(user)) {
            session.getUsers().add(user);
            sessionRepository.save(session);
        }

        return ResponseEntity.ok(
                new ApiResponse(true, "Inscription à la session " + session.getTitle() + " enregistrée"));
    }

    /**
     * GET /api/sessions/my
     */
    @GetMapping("/my")
    public ResponseEntity<?> getMySessions(Authentication authentication) {
        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        List<Long> sessionIds = user.getSessions() != null
                ? user.getSessions().stream().map(s -> s.getId()).toList()
                : List.of();

        return ResponseEntity.ok(Map.of(
                "userId", user.getId(),
                "enrolledSessionIds", sessionIds
        ));
    }

    /**
     * GET /api/sessions/pro/progression
     */
    @GetMapping("/pro/progression")
    public ResponseEntity<?> getProLevelProgression(Authentication authentication) {
        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        try {
            Map<String, Object> progression = progressionService.getUserLevelProgression(user.getId());
            enrichWithFinalQuizData(progression, user.getId());

            // ✅ Toujours inclure le niveau du token comme source de vérité pour le déblocage
            progression.put("userNiveau", user.getNiveau() != null ? user.getNiveau().name() : "DEBUTANT");

            return ResponseEntity.ok(progression);
        } catch (Exception e) {
            // Retourner une progression minimale plutôt qu'une erreur 400/500
            Map<String, Object> fallback = new java.util.HashMap<>();
            String userNiveau = user.getNiveau() != null ? user.getNiveau().name() : "DEBUTANT";
            fallback.put("userNiveau", userNiveau);
            fallback.put("currentLevel", userNiveau);
            Map<String, Boolean> unlocked = new java.util.HashMap<>();
            unlocked.put("DEBUTANT", true);
            unlocked.put("INTERMEDIAIRE", user.getNiveau() == Niveau.INTERMEDIAIRE || user.getNiveau() == Niveau.EXPERT);
            unlocked.put("EXPERT", user.getNiveau() == Niveau.EXPERT);
            fallback.put("unlocked", unlocked);
            return ResponseEntity.ok(fallback);
        }
    }

    /**
     * GET /api/sessions/pro/level-status/{niveau}
     */
    @GetMapping("/pro/level-status/{niveau}")
    public ResponseEntity<?> getLevelStatus(
            @PathVariable String niveau,
            Authentication authentication) {
        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        try {
            Niveau niveauEnum = Niveau.valueOf(niveau.toUpperCase());
            // ✅ Vérifier via Score (quiz final) plutôt que UserAnswer
            boolean completed = isFinalQuizDoneForLevel(user.getId(), niveauEnum);
            boolean unlocked = progressionService.isLevelUnlocked(user.getId(), niveauEnum);

            return ResponseEntity.ok(Map.of(
                    "niveau", niveauEnum.toString(),
                    "completed", completed,
                    "unlocked", unlocked,
                    "answered", progressionService.getAnsweredQuestionsForLevel(user.getId(), niveauEnum),
                    "total", progressionService.getTotalQuestionsForLevel(niveauEnum)
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Niveau invalide: " + niveau));
        }
    }

    /**
     * POST /api/sessions/pro/level-complete/{niveau}
     * ✅ CORRIGÉ : avance toujours au niveau suivant si l'utilisateur est authentifié.
     * Le quiz final est sauvegardé en asynchrone côté frontend - on ne bloque plus sur ce check.
     */
    @PostMapping("/pro/level-complete/{niveau}")
    public ResponseEntity<?> completeLevelAndAdvance(
            @PathVariable String niveau,
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        try {
            Niveau niveauEnum = Niveau.valueOf(niveau.toUpperCase());

            // Déterminer le niveau suivant
            Niveau nextLevel = null;
            if (niveauEnum == Niveau.DEBUTANT)           nextLevel = Niveau.INTERMEDIAIRE;
            else if (niveauEnum == Niveau.INTERMEDIAIRE) nextLevel = Niveau.EXPERT;

            if (nextLevel == null) {
                // Expert = dernier niveau
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Félicitations ! Vous avez terminé tous les niveaux PRO",
                    "currentLevel", niveauEnum.name(),
                    "nextLevel", (Object) null,
                    "allCompleted", true,
                    "newToken", jwtUtil.generateToken(user)
                ));
            }

            // ✅ Passer au niveau suivant en BDD seulement si pas déjà à ce niveau ou au-delà
            boolean alreadyAdvanced = user.getNiveau() != null &&
                (user.getNiveau() == nextLevel || user.getNiveau() == Niveau.EXPERT
                    && nextLevel == Niveau.INTERMEDIAIRE);
            if (!alreadyAdvanced) {
                user.setNiveau(nextLevel);
                userRepository.save(user);
            }

            // ✅ Générer un nouveau token avec le niveau mis à jour
            String newToken = jwtUtil.generateToken(user);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Passage au niveau " + nextLevel.name() + " réussi !",
                "previousLevel", niveauEnum.name(),
                "currentLevel", nextLevel.name(),
                "newToken", newToken
            ));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Niveau invalide: " + niveau));
        }
    }

    /**
     * POST /api/sessions/pro/save-answer
     */
    @PostMapping("/pro/save-answer")
    public ResponseEntity<?> saveUserAnswer(
            @RequestBody Map<String, Object> request,
            Authentication authentication) {
        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        Long questionId = extractLong(request.get("questionId"));
        String selectedOption = (String) request.get("selectedOption");
        Boolean isCorrect = extractBoolean(request.get("isCorrect"));
        String competenceType = (String) request.get("competenceType");

        if (questionId == null || selectedOption == null)
            return ResponseEntity.badRequest().body(new ApiResponse(false, "questionId et selectedOption sont obligatoires"));

        com.example.demo.entity.Question question = questionRepository.findById(questionId).orElse(null);
        if (question == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Question non trouvée"));

        UserAnswer answer = new UserAnswer();
        answer.setUser(user);
        answer.setQuestion(question);
        answer.setSelectedOption(selectedOption);
        answer.setIsCorrect(isCorrect != null ? isCorrect : false);
        answer.setCompetenceType(competenceType != null ? competenceType : "");

        UserAnswer saved = userAnswerService.saveAnswerNoDuplicate(answer);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Réponse enregistrée",
                "answerId", saved.getId()
        ));
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Helpers
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * ✅ Vérifie si le quiz final d'un niveau est complété via la table scores
     */
    private boolean isFinalQuizDoneForLevel(Long userId, Niveau niveau) {
        try {
            String labelKeyword = switch (niveau) {
                case DEBUTANT      -> "Quiz Final Niveau D";    // Capture "Quiz Final Niveau Débutant"
                case INTERMEDIAIRE -> "Niveau Int";             // Capture "Niveau Intermédiaire" sans le tiret spécial
                case EXPERT        -> "Quiz Final Niveau E";    // Capture "Quiz Final Niveau Expert"
            };
            return scoreRepository.existsByUserIdAndLabelContaining(userId, labelKeyword);
        } catch (Exception e) {
            // En cas d'erreur DB, ne pas bloquer la progression
            return false;
        }
    }

    /**
     * ✅ Enrichit la progression avec les données du quiz final depuis scores
     */
    @SuppressWarnings("unchecked")
    private void enrichWithFinalQuizData(Map<String, Object> progression, Long userId) {
        for (Niveau niveau : Niveau.values()) {
            boolean finalDone = isFinalQuizDoneForLevel(userId, niveau);
            Object levelObj = progression.get(niveau.name());
            if (levelObj instanceof Map) {
                ((Map<String, Object>) levelObj).put("finalQuizDone", finalDone);
                // Si le quiz final est fait, le niveau est complété
                if (finalDone) {
                    ((Map<String, Object>) levelObj).put("completed", true);
                }
            }
        }

        // Recalculer unlocked et currentLevel avec les données enrichies
        Map<String, Object> deb  = (Map<String, Object>) progression.get("DEBUTANT");
        Map<String, Object> inter = (Map<String, Object>) progression.get("INTERMEDIAIRE");

        boolean debDone   = deb  != null && Boolean.TRUE.equals(deb.get("completed"));
        boolean interDone = inter != null && Boolean.TRUE.equals(inter.get("completed"));

        Map<String, Boolean> unlocked = new java.util.HashMap<>();
        unlocked.put("DEBUTANT", true);
        unlocked.put("INTERMEDIAIRE", debDone);
        unlocked.put("EXPERT", interDone);
        progression.put("unlocked", unlocked);

        if (debDone && interDone)    progression.put("currentLevel", "EXPERT");
        else if (debDone)            progression.put("currentLevel", "INTERMEDIAIRE");
        else                         progression.put("currentLevel", "DEBUTANT");
    }

    private Long extractLong(Object value) {
        if (value == null) return null;
        if (value instanceof Long l) return l;
        if (value instanceof Integer i) return i.longValue();
        if (value instanceof String s) { try { return Long.parseLong(s); } catch (NumberFormatException e) { return null; } }
        return null;
    }

    private Boolean extractBoolean(Object value) {
        if (value == null) return null;
        if (value instanceof Boolean b) return b;
        if (value instanceof String s) return "true".equalsIgnoreCase(s);
        return null;
    }
}

