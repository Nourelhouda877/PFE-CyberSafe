package com.example.demo.service;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Score;
import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.QuizRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserAnswerRepository;

@Service
public class ProLevelProgressionService {

    private final UserAnswerRepository userAnswerRepository;
    private final SessionRepository sessionRepository;
    private final QuestionRepository questionRepository;
    private final QuizRepository quizRepository;
    private final ScoreRepository scoreRepository;

    // Nombre de sessions par niveau (valeur de référence si la BDD ne retourne rien)
    private static final int SESSIONS_PAR_NIVEAU = 4;

    public ProLevelProgressionService(
            UserAnswerRepository userAnswerRepository,
            SessionRepository sessionRepository,
            QuestionRepository questionRepository,
            QuizRepository quizRepository,
            ScoreRepository scoreRepository) {
        this.userAnswerRepository = userAnswerRepository;
        this.sessionRepository = sessionRepository;
        this.questionRepository = questionRepository;
        this.quizRepository = quizRepository;
        this.scoreRepository = scoreRepository;
    }

    /**
     * Récupère les sessions d'un niveau PRO.
     * Essaie plusieurs stratégies pour maximiser les chances de trouver les sessions.
     */
    private List<Session> getSessionsForLevel(Niveau niveau) {
        // Stratégie 1 : profil + niveau (cas nominal)
        List<Session> sessions =
            sessionRepository.findByProfilAndNiveauOrderByOrdre(Profil.PROFESSIONNEL, niveau);
        if (sessions != null && !sessions.isEmpty()) return sessions;

        // Stratégie 2 : niveau seulement (si profil non renseigné en BDD)
        sessions = sessionRepository.findAll().stream()
            .filter(s -> niveau.equals(s.getNiveau()))
            .sorted((a, b) -> {
                int oa = a.getOrdre() != null ? a.getOrdre() : 0;
                int ob = b.getOrdre() != null ? b.getOrdre() : 0;
                return Integer.compare(oa, ob);
            })
            .toList();
        return sessions != null ? sessions : java.util.Collections.emptyList();
    }

    /**
     * Collecte les IDs de sessions complétées pour un utilisateur.
     *
     * TROIS sources combinées (OR) pour couvrir tous les cas :
     *   1. Scores dont quiz.session existe et QuizType = NORMAL (quiz de session)
     *   2. Scores avec sessionId direct (enregistrés par saveSessionScore() sans quiz)
     *   3. Sessions auxquelles l'utilisateur est inscrit (enrolledSessionIds)
     */
    private Set<Long> getCompletedSessionIds(Long userId) {
        Set<Long> completedIds = new HashSet<>();

        // Source 1 : scores liés à un quiz de session (NORMAL)
        try {
            List<Long> viaQuiz = scoreRepository.findCompletedSessionIdsByUserId(userId);
            if (viaQuiz != null) completedIds.addAll(viaQuiz);
        } catch (Exception ignored) {}

        // Source 2 : scores avec sessionId direct (saveSessionScore() du frontend)
        try {
            List<Long> viaDirect = scoreRepository.findDirectSessionIdsByUserId(userId);
            if (viaDirect != null) completedIds.addAll(viaDirect);
        } catch (Exception ignored) {}

        return completedIds;
    }

    /**
     * Compte les sessions complétées pour un niveau via les scores.
     *
     * Utilise deux approches et prend le maximum :
     *   A) Comptage via IDs de sessions (croisement avec sessions BDD)
     *   B) Comptage direct via ScoreRepository.countCompletedSessionsByNiveauAndProfil
     */
    private int countCompletedForLevel(Long userId, Niveau niveau, List<Session> sessions) {
        Set<Long> completedIds = getCompletedSessionIds(userId);

        // Approche A : croisement avec les sessions de la BDD
        int countA = (int) sessions.stream()
            .filter(s -> completedIds.contains(s.getId()))
            .count();

        // Approche B : requête directe niveau+profil (plus fiable si sessions bien taguées)
        int countB = 0;
        try {
            Long countB_long = scoreRepository.countCompletedSessionsByNiveauAndProfil(
                userId, niveau, Profil.PROFESSIONNEL);
            countB = countB_long != null ? countB_long.intValue() : 0;
        } catch (Exception ignored) {}

        // On prend le maximum des deux approches
        return Math.max(countA, countB);
    }

    public boolean isFinalQuizPassed(Long userId, Niveau niveau) {
        // ✅ Méthode 1 : Vérification via QuizType.FINAL (la plus fiable — pas de faux positif)
        try {
            List<Score> finalScores = scoreRepository.findFinalQuizScores(userId, niveau, Profil.PROFESSIONNEL);
            if (finalScores != null && !finalScores.isEmpty()) return true;
        } catch (Exception ignored) {}

        // ✅ Méthode 2 : Tous les labels réellement envoyés par les dashboards frontend
        java.util.List<String> allLabels = switch (niveau) {
            case DEBUTANT      -> java.util.List.of(
                "Quiz Final — Pro Débutant",
                "Quiz Final Niveau Débutant",
                "Quiz Final Niveau DEBUTANT",
                "Quiz Final Niveau DEBUTANT"
            );
            case INTERMEDIAIRE -> java.util.List.of(
                "Quiz Final — Niveau Intermédiaire",
                "Quiz Final Niveau Intermédiaire",
                "Quiz Final Niveau INTERMEDIAIRE",
                "Quiz Final Niveau INTERMEDIAIRE"
            );
            case EXPERT, PRO   -> java.util.List.of(
                "Quiz Final — Niveau Expert",
                "Quiz Final Niveau Expert",
                "Quiz Final Niveau EXPERT",
                "Expert — Professionnel",
                "Expert — Professionnel"
            );
        };
        for (String lbl : allLabels) {
            try {
                if (scoreRepository.existsPassingScoreByUserIdAndLabelContaining(userId, lbl)) return true;
            } catch (Exception ignored) {}
        }
        return false;
    }

    public Double getFinalQuizBestScore(Long userId, Niveau niveau) {
        List<Score> allScores = scoreRepository.findByUserId(userId);
        List<String> keywords = switch (niveau) {
            case DEBUTANT      -> java.util.List.of("Quiz Final — Pro Débutant", "Quiz Final Niveau Débutant", "Quiz Final Niveau DEBUTANT");
            case INTERMEDIAIRE -> java.util.List.of("Quiz Final — Niveau Intermédiaire", "Quiz Final Niveau Intermédiaire", "Quiz Final Niveau INTERMEDIAIRE");
            case EXPERT, PRO   -> java.util.List.of("Quiz Final — Niveau Expert", "Quiz Final Niveau Expert", "Quiz Final Niveau EXPERT", "Expert — Professionnel");
        };
        return allScores.stream()
            .filter(s -> s.getLabel() != null && s.getScore() != null && s.getScore() >= 70
                && keywords.stream().anyMatch(kw -> s.getLabel().contains(kw)))
            .mapToDouble(Score::getScore)
            .max()
            .orElse(-1);
    }

    public Map<String, Object> getUserLevelProgression(Long userId) {
        Map<String, Object> progression = new HashMap<>();

        for (Niveau niveau : new Niveau[]{Niveau.DEBUTANT, Niveau.INTERMEDIAIRE, Niveau.EXPERT}) {
            Map<String, Object> levelData = new HashMap<>();

            List<Session> sessions = getSessionsForLevel(niveau);
            // Utilise SESSIONS_PAR_NIVEAU si la BDD ne retourne rien (fallback)
            int totalSessions = sessions.isEmpty() ? SESSIONS_PAR_NIVEAU : sessions.size();

            int completedCount = countCompletedForLevel(userId, niveau, sessions);
            // Plafonner à totalSessions pour éviter des valeurs aberrantes
            completedCount = Math.min(completedCount, totalSessions);

            boolean finalQuizPassed = isFinalQuizPassed(userId, niveau);
            double bestFinalScore   = getFinalQuizBestScore(userId, niveau);

            boolean allSessionsDone = completedCount >= totalSessions;
            boolean completed       = allSessionsDone && finalQuizPassed;

            // percentage : 90% pour les sessions + 10% pour le quiz final
            int sessionPct = (completedCount * 90) / totalSessions;
            int quizPct    = finalQuizPassed ? 10 : 0;
            int percentage = Math.min(100, sessionPct + quizPct);

            levelData.put("answered",       completedCount);
            levelData.put("total",          totalSessions);
            levelData.put("completed",      completed);
            levelData.put("percentage",     percentage);
            levelData.put("finalQuizDone",  finalQuizPassed);
            levelData.put("finalQuizScore", bestFinalScore >= 0 ? bestFinalScore : null);
            progression.put(niveau.toString(), levelData);
        }

        Map<String, Boolean> unlocked = new HashMap<>();
        boolean debDone   = Boolean.TRUE.equals(((Map<?,?>) progression.get("DEBUTANT")).get("completed"));
        boolean interDone = Boolean.TRUE.equals(((Map<?,?>) progression.get("INTERMEDIAIRE")).get("completed"));

        unlocked.put("DEBUTANT",      true);
        unlocked.put("INTERMEDIAIRE", debDone);
        unlocked.put("EXPERT",        interDone);
        progression.put("unlocked", unlocked);

        if (debDone && interDone) progression.put("currentLevel", "EXPERT");
        else if (debDone)         progression.put("currentLevel", "INTERMEDIAIRE");
        else                      progression.put("currentLevel", "DEBUTANT");

        return progression;
    }

    public boolean isLevelCompleted(Long userId, Niveau niveau) {
        List<Session> sessions = getSessionsForLevel(niveau);
        int total = sessions.isEmpty() ? SESSIONS_PAR_NIVEAU : sessions.size();
        int completed = countCompletedForLevel(userId, niveau, sessions);
        return completed >= total && isFinalQuizPassed(userId, niveau);
    }

    public boolean isLevelUnlocked(Long userId, Niveau niveau) {
        if (niveau == Niveau.DEBUTANT)      return true;
        if (niveau == Niveau.INTERMEDIAIRE) return isLevelCompleted(userId, Niveau.DEBUTANT);
        if (niveau == Niveau.EXPERT)        return isLevelCompleted(userId, Niveau.INTERMEDIAIRE);
        return false;
    }

    public int getAnsweredQuestionsForLevel(Long userId, Niveau niveau) {
        List<Session> sessions = getSessionsForLevel(niveau);
        return countCompletedForLevel(userId, niveau, sessions);
    }

    public int getTotalQuestionsForLevel(Niveau niveau) {
        List<Session> sessions = getSessionsForLevel(niveau);
        return sessions.isEmpty() ? SESSIONS_PAR_NIVEAU : sessions.size();
    }
}












































































































