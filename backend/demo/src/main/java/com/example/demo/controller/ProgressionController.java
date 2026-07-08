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

import com.example.demo.entity.Score;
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
    private final ScoreRepository scoreRepository;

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
     *
     * Règle d'unlock : user.niveau en BDD est la source de vérité pour le déblocage.
     * Si user.niveau = INTERMEDIAIRE → Débutant forcément réussi → INTERMEDIAIRE unlocked.
     * Si user.niveau = EXPERT        → Intermédiaire forcément réussi → EXPERT unlocked.
     *
     * La valeur "completed" affichée sur la carte reste calculée par ProLevelProgressionService
     * (sessions + quiz final) et n'est PAS forcée depuis user.niveau, sauf pour les niveaux
     * STRICTEMENT inférieurs au niveau BDD actuel (preuve irréfutable de complétion).
     */
    @GetMapping("/pro/progression")
    public ResponseEntity<?> getProLevelProgression(Authentication authentication) {
        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        String userNiveauStr = user.getNiveau() != null ? user.getNiveau().name() : "DEBUTANT";
        boolean userIsInterOrAbove = user.getNiveau() == Niveau.INTERMEDIAIRE || user.getNiveau() == Niveau.EXPERT;
        boolean userIsExpert       = user.getNiveau() == Niveau.EXPERT;

        try {
            Map<String, Object> progression = progressionService.getUserLevelProgression(user.getId());

            @SuppressWarnings("unchecked")
            Map<String, Object> debData   = (Map<String, Object>) progression.get("DEBUTANT");
            @SuppressWarnings("unchecked")
            Map<String, Object> interData = (Map<String, Object>) progression.get("INTERMEDIAIRE");

            boolean debCompleted   = debData   != null && Boolean.TRUE.equals(debData.get("completed"));
            boolean interCompleted = interData != null && Boolean.TRUE.equals(interData.get("completed"));

            // user.niveau BDD = preuve que les niveaux précédents sont complétés.
            // On force completed=true UNIQUEMENT pour les niveaux INFÉRIEURS au niveau BDD,
            // sans toucher au niveau actuel (dont completed doit rester calculé par le service).
            if (userIsInterOrAbove && !debCompleted && debData != null) {
                debData.put("completed",  true);
                debData.put("percentage", 100);
                debCompleted = true;
            }
            if (userIsExpert && !interCompleted && interData != null) {
                interData.put("completed",  true);
                interData.put("percentage", 100);
                interCompleted = true;
            }

            // unlocked : niveau précédent completed OU user.niveau BDD le prouve
            Map<String, Boolean> unlocked = new java.util.HashMap<>();
            unlocked.put("DEBUTANT",      true);
            unlocked.put("INTERMEDIAIRE", debCompleted   || userIsInterOrAbove);
            unlocked.put("EXPERT",        interCompleted || userIsExpert);
            progression.put("unlocked", unlocked);

            // currentLevel = niveau BDD (source de vérité)
            String currentLevel = userNiveauStr; // déjà DEBUTANT/INTERMEDIAIRE/EXPERT
            // Si le service calcule un niveau plus avancé (cas rare), on le respecte
            if (interCompleted && !userIsExpert)    currentLevel = "EXPERT";
            else if (debCompleted && !userIsInterOrAbove && !userIsExpert) currentLevel = "INTERMEDIAIRE";
            progression.put("currentLevel", currentLevel);
            progression.put("userNiveau",   userNiveauStr);

            return ResponseEntity.ok(progression);

        } catch (Exception e) {
            // Fallback basé sur user.niveau BDD
            Map<String, Object> fallback = new java.util.HashMap<>();
            fallback.put("userNiveau",   userNiveauStr);
            fallback.put("currentLevel", userNiveauStr);

            Map<String, Boolean> unlocked = new java.util.HashMap<>();
            unlocked.put("DEBUTANT",      true);
            unlocked.put("INTERMEDIAIRE", userIsInterOrAbove);
            unlocked.put("EXPERT",        userIsExpert);
            fallback.put("unlocked", unlocked);

            for (String niv : new String[]{"DEBUTANT", "INTERMEDIAIRE", "EXPERT"}) {
                Map<String, Object> lvl = new java.util.HashMap<>();
                lvl.put("answered", 0); lvl.put("total", 0);
                lvl.put("completed", false); lvl.put("percentage", 0);
                lvl.put("finalQuizDone", false);
                fallback.put(niv, lvl);
            }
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
            boolean completed = isFinalQuizDoneForLevel(user.getId(), niveauEnum);
            boolean unlocked  = progressionService.isLevelUnlocked(user.getId(), niveauEnum);

            // ✅ FIX : combiner avec user.niveau pour l'unlock
            if (!unlocked) {
                if (niveauEnum == Niveau.INTERMEDIAIRE)
                    unlocked = user.getNiveau() == Niveau.INTERMEDIAIRE || user.getNiveau() == Niveau.EXPERT;
                else if (niveauEnum == Niveau.EXPERT)
                    unlocked = user.getNiveau() == Niveau.EXPERT;
            }

            return ResponseEntity.ok(Map.of(
                    "niveau",    niveauEnum.toString(),
                    "completed", completed,
                    "unlocked",  unlocked,
                    "answered",  progressionService.getAnsweredQuestionsForLevel(user.getId(), niveauEnum),
                    "total",     progressionService.getTotalQuestionsForLevel(niveauEnum)
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, "Niveau invalide: " + niveau));
        }
    }

    /**
     * POST /api/sessions/pro/level-complete/{niveau}
     * ✅ SÉCURISÉ : avance au niveau suivant UNIQUEMENT si le quiz final est réussi avec score ≥ 70%.
     */
    @PostMapping("/pro/level-complete/{niveau}")
    public ResponseEntity<?> completeLevelAndAdvance(
            @PathVariable String niveau,
            @RequestBody(required = false) Map<String, Object> body,
            Authentication authentication) {

        if (authentication == null || authentication.getName() == null)
            return ResponseEntity.status(401).body(new ApiResponse(false, "Non authentifié"));

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null)
            return ResponseEntity.status(404).body(new ApiResponse(false, "Utilisateur non trouvé"));

        try {
            Niveau niveauEnum = Niveau.valueOf(niveau.toUpperCase());

            // ── Vérifier le quiz final ─────────────────────────────────────────────
            // Priorité 1 : score fourni directement dans le body (évite toute race condition)
            // Priorité 2 : recherche en BDD via hasPassed70()
            boolean quizPassed = false;

            if (body != null && body.containsKey("score")) {
                try {
                    double scoreVal = ((Number) body.get("score")).doubleValue();
                    if (scoreVal >= 70) {
                        quizPassed = true;
                        // Sauvegarder également en BDD pour historique
                        try {
                            String label = body.containsKey("label") ? (String) body.get("label")
                                : "Quiz Final Niveau " + (niveauEnum == Niveau.DEBUTANT ? "Débutant"
                                    : niveauEnum == Niveau.INTERMEDIAIRE ? "Intermédiaire" : "Expert");
                            Score s = new Score();
                            s.setUser(user);
                            s.setScore(scoreVal);
                            s.setLabel(label);
                            s.setDatePassage(java.time.LocalDateTime.now());
                            scoreRepository.save(s);
                            System.out.println("[level-complete] Score " + scoreVal + "% sauvegardé pour " + email + " niveau " + niveauEnum);
                        } catch (Exception scoreEx) {
                            System.err.println("[level-complete] Score non sauvegardé (non bloquant): " + scoreEx.getMessage());
                        }
                    } else {
                        return ResponseEntity.status(403).body(new ApiResponse(false,
                            "Le quiz final doit être réussi avec un score ≥ 70%. Score reçu : " + scoreVal + "%"));
                    }
                } catch (Exception e) {
                    System.err.println("[level-complete] Impossible de lire le score du body: " + e.getMessage());
                }
            }

            // Si pas de score dans le body, vérifier en BDD
            if (!quizPassed) {
                quizPassed = hasPassed70(user.getId(), niveauEnum);
            }

            if (!quizPassed) {
                return ResponseEntity.status(403).body(new ApiResponse(false,
                    "Le niveau " + niveauEnum.name() + " n'est pas débloqué : "
                    + "le quiz final doit être réussi avec un score ≥ 70%."));
            }

            // Déterminer le niveau suivant
            Niveau nextLevel = null;
            if (niveauEnum == Niveau.DEBUTANT)           nextLevel = Niveau.INTERMEDIAIRE;
            else if (niveauEnum == Niveau.INTERMEDIAIRE) nextLevel = Niveau.EXPERT;

            if (nextLevel == null) {
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Félicitations ! Vous avez terminé tous les niveaux PRO",
                    "currentLevel", niveauEnum.name(),
                    "nextLevel", (Object) null,
                    "allCompleted", true,
                    "newToken", jwtUtil.generateToken(user)
                ));
            }

            // Passer au niveau suivant en BDD (toujours, même si déjà à ce niveau — idempotent)
            user.setNiveau(nextLevel);

            // ── Enregistrer les XP du niveau complété ─────────────────────────────
            // Le body peut contenir "xp" (calculé par le frontend via computeXP)
            if (body != null && body.containsKey("xp")) {
                try {
                    int xpEarned = ((Number) body.get("xp")).intValue();
                    if (xpEarned > 0) {
                        user.addXp(xpEarned);
                        System.out.println("[level-complete] +" + xpEarned + " XP pour " + email
                            + " (niveau " + niveauEnum + ") → total=" + user.getNbXp());
                    }
                } catch (Exception xpEx) {
                    System.err.println("[level-complete] XP non enregistrés (non bloquant): " + xpEx.getMessage());
                }
            }

            userRepository.save(user);
            System.out.println("[level-complete] ✅ Niveau BDD mis à jour : " + email + " → " + nextLevel.name());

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
     * Vérifie si l'utilisateur a réussi le quiz final d'un niveau avec score ≥ 70%.
     * Accepte TOUS les formats de labels utilisés par les différents dashboards frontend.
     *
     * Labels réels observés :
     *   DashboardProDebutant.jsx     → "Quiz Final — Pro Débutant"
     *   DashboardProIntermediare.jsx → "Quiz Final — Niveau Intermédiaire"
     *   DashboardProExpert.jsx       → "Quiz Final Niveau Expert — Professionnel"
     *   ProDashboardCore.jsx         → "Quiz Final Niveau Débutant"
     */
    private boolean hasPassed70(Long userId, Niveau niveau) {
        // ✅ Méthode 1 : via QuizType.FINAL (la plus fiable — filtre par type de quiz)
        try {
            List<Score> finalScores = scoreRepository.findFinalQuizScores(
                userId, niveau, com.example.demo.enums.Profil.PROFESSIONNEL);
            if (finalScores != null && !finalScores.isEmpty()) return true;
        } catch (Exception ignored) {}

        // ✅ Méthode 2 : via label exact du quiz final (utilisé par les dashboards)
        // Label exact : "Quiz Final — Niveau Intermédiaire", "Quiz Final — Pro Débutant", etc.
        List<String> exactLabels = switch (niveau) {
            case DEBUTANT      -> java.util.List.of("Quiz Final — Pro Débutant", "Quiz Final Niveau Débutant");
            case INTERMEDIAIRE -> java.util.List.of("Quiz Final — Niveau Intermédiaire", "Quiz Final Niveau Intermédiaire");
            case EXPERT, PRO   -> java.util.List.of("Quiz Final — Niveau Expert", "Quiz Final Niveau Expert", "Quiz Final Expert");
        };
        for (String lbl : exactLabels) {
            try {
                if (scoreRepository.existsPassingScoreByUserIdAndLabelContaining(userId, lbl)) return true;
            } catch (Exception ignored) {}
        }
        return false;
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

    private boolean isFinalQuizDoneForLevel(Long userId, Niveau niveau) {
        try {
            // Méthode 1 : via QuizType.FINAL
            List<Score> finalScores = scoreRepository.findFinalQuizScores(
                userId, niveau, com.example.demo.enums.Profil.PROFESSIONNEL);
            if (finalScores != null && !finalScores.isEmpty()) return true;
        } catch (Exception ignored) {}
        try {
            // Méthode 2 : labels exacts utilisés par les dashboards
            List<String> exactLabels = switch (niveau) {
                case DEBUTANT      -> java.util.List.of("Quiz Final — Pro Débutant", "Quiz Final Niveau Débutant");
                case INTERMEDIAIRE -> java.util.List.of("Quiz Final — Niveau Intermédiaire", "Quiz Final Niveau Intermédiaire");
                case EXPERT, PRO   -> java.util.List.of("Quiz Final — Niveau Expert", "Quiz Final Niveau Expert", "Quiz Final Expert");
            };
            for (String lbl : exactLabels) {
                if (scoreRepository.existsPassingScoreByUserIdAndLabelContaining(userId, lbl)) return true;
            }
        } catch (Exception e) {}
        return false;
    }

    @SuppressWarnings("unchecked")
    private void enrichWithFinalQuizData(Map<String, Object> progression, Long userId) {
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































































































































































































































































































































































































































































































































































































































































































































































