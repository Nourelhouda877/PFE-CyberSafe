package com.example.demo.controller;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.repository.CoursRepository;
import com.example.demo.repository.QuestionRepository;
import com.example.demo.repository.QuizRepository;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.repository.UserRepository;

@RestController
@RequestMapping("/api/admin/stats")
public class AdminStatsController {

    private final UserRepository    userRepository;
    private final SessionRepository sessionRepository;
    private final CoursRepository   coursRepository;
    private final QuizRepository    quizRepository;
    private final QuestionRepository questionRepository;
    private final ScoreRepository   scoreRepository;

    public AdminStatsController(UserRepository userRepository,
                                SessionRepository sessionRepository,
                                CoursRepository coursRepository,
                                QuizRepository quizRepository,
                                QuestionRepository questionRepository,
                                ScoreRepository scoreRepository) {
        this.userRepository     = userRepository;
        this.sessionRepository  = sessionRepository;
        this.coursRepository    = coursRepository;
        this.quizRepository     = quizRepository;
        this.questionRepository = questionRepository;
        this.scoreRepository    = scoreRepository;
    }

    // ══════════════════════════════════════════════
    // GET /api/admin/stats/overview
    // ══════════════════════════════════════════════
    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers",     userRepository.count());
        stats.put("totalSessions",  sessionRepository.count());
        stats.put("totalCours",     coursRepository.count());
        stats.put("totalQuizzes",   quizRepository.count());
        stats.put("totalQuestions", questionRepository.count());
        stats.put("totalScores",    scoreRepository.count());
        stats.put("newUsersToday",  userRepository.countNewUsersToday());
        stats.put("avgScore",       scoreRepository.findAverageScore());
        stats.put("avgScoreEnfant", scoreRepository.findAverageScoreEnfant());
        stats.put("avgScorePro",    scoreRepository.findAverageScorePro());
        stats.put("enfants",        userRepository.countByProfil(com.example.demo.enums.Profil.ENFANT));
        stats.put("professionnels", userRepository.countByProfil(com.example.demo.enums.Profil.PROFESSIONNEL));
        return ResponseEntity.ok(stats);
    }

    // GET /api/admin/stats/users — liste complète
    @GetMapping("/users")
    public ResponseEntity<?> getUserStats() {
        return ResponseEntity.ok(userRepository.findAll().stream().map(u -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id",        u.getId());
            m.put("prenom",    u.getPrenom()    != null ? u.getPrenom()    : "");
            m.put("nom",       u.getNom()       != null ? u.getNom()       : "");
            m.put("email",     u.getEmail()     != null ? u.getEmail()     : "");
            m.put("profil",    u.getProfil()    != null ? u.getProfil().name()   : "");
            m.put("niveau",    u.getNiveau()    != null ? u.getNiveau().name()   : "");
            m.put("role",      u.getRole()      != null ? u.getRole().name()     : "");
            m.put("age",       u.getAge());
            m.put("profession",u.getProfession()!= null ? u.getProfession(): "");
            m.put("provider",  u.getProvider()  != null ? u.getProvider()  : "LOCAL");
            m.put("dateCrea",  u.getDateCrea()  != null ? u.getDateCrea().toString() : "");
            m.put("actif",        u.getActif()        != null ? u.getActif()        : true);
            m.put("blockedUntil", u.getBlockedUntil() != null ? u.getBlockedUntil().toString() : null);
            return m;
        }).toList());
    }

    // GET /api/admin/stats/users/by-profil
    @GetMapping("/users/by-profil")
    public ResponseEntity<?> getUsersByProfil() {
        return ResponseEntity.ok(userRepository.countByProfilGrouped().stream().map(r ->
            Map.of("profil", r[0] != null ? r[0].toString() : "INCONNU", "count", r[1])
        ).toList());
    }

    // GET /api/admin/stats/users/by-niveau
    @GetMapping("/users/by-niveau")
    public ResponseEntity<?> getUsersByNiveau() {
        return ResponseEntity.ok(userRepository.countByNiveauGrouped().stream().map(r ->
            Map.of("niveau", r[0] != null ? r[0].toString() : "INCONNU", "count", r[1])
        ).toList());
    }

    // GET /api/admin/stats/users/by-profil-niveau
    @GetMapping("/users/by-profil-niveau")
    public ResponseEntity<?> getUsersByProfilNiveau() {
        return ResponseEntity.ok(userRepository.countByProfilAndNiveau().stream().map(r ->
            Map.of("profil", r[0] != null ? r[0].toString() : "",
                   "niveau", r[1] != null ? r[1].toString() : "",
                   "count",  r[2])
        ).toList());
    }

    // GET /api/admin/stats/users/inscriptions-par-mois
    @GetMapping("/users/inscriptions-par-mois")
    public ResponseEntity<?> getInscriptionsParMois() {
        List<Object[]> raw = userRepository.countInscriptionsByMonth(LocalDateTime.now().minusMonths(12));
        return ResponseEntity.ok(raw.stream().map(r -> {
            int y = ((Number)r[0]).intValue(), mo = ((Number)r[1]).intValue();
            return Map.of("label", String.format("%04d-%02d", y, mo), "annee", y, "mois", mo, "count", r[2]);
        }).toList());
    }

    // GET /api/admin/stats/sessions/populaires
    @GetMapping("/sessions/populaires")
    public ResponseEntity<?> getSessionsPopulaires() {
        return ResponseEntity.ok(sessionRepository.findMostPopularSessions().stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("sessionId", r[0]); m.put("titre",  r[1] != null ? r[1] : "");
            m.put("niveau",    r[2] != null ? r[2].toString() : "");
            m.put("profil",    r[3] != null ? r[3].toString() : "");
            m.put("nbInscrits",r[4]);
            return m;
        }).toList());
    }

    // GET /api/admin/stats/sessions/completion
    @GetMapping("/sessions/completion")
    public ResponseEntity<?> getSessionsCompletion() {
        return ResponseEntity.ok(sessionRepository.findSessionCompletionStats().stream().map(r -> {
            long ins  = r[4] != null ? ((Number)r[4]).longValue() : 0L;
            long comp = r[5] != null ? ((Number)r[5]).longValue() : 0L;
            double taux = ins > 0 ? Math.round(comp * 100.0 / ins * 10.0) / 10.0 : 0.0;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("sessionId",   r[0]); m.put("titre", r[1] != null ? r[1] : "");
            m.put("niveau",      r[2] != null ? r[2].toString() : "");
            m.put("profil",      r[3] != null ? r[3].toString() : "");
            m.put("nbInscrits",  ins); m.put("nbCompletes", comp); m.put("tauxCompletion", taux);
            return m;
        }).toList());
    }

    // GET /api/admin/stats/quiz/scores-moyens
    @GetMapping("/quiz/scores-moyens")
    public ResponseEntity<?> getScoresMoyens() {
        return ResponseEntity.ok(scoreRepository.findAverageScoreByQuiz().stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("quizId",       r[0]);
            m.put("sessionTitre", r[1] != null ? r[1] : "");
            m.put("scoreMoyen",   r[2] != null ? Math.round(((Number)r[2]).doubleValue()*10.0)/10.0 : 0.0);
            m.put("nbPassages",   r[3]);
            return m;
        }).toList());
    }

    // GET /api/admin/stats/quiz/scores-par-mois
    @GetMapping("/quiz/scores-par-mois")
    public ResponseEntity<?> getScoresParMois() {
        List<Object[]> raw = scoreRepository.findScoreStatsByMonth(LocalDateTime.now().minusMonths(12));
        return ResponseEntity.ok(raw.stream().map(r -> {
            int y = ((Number)r[0]).intValue(), mo = ((Number)r[1]).intValue();
            return Map.of("label", String.format("%04d-%02d", y, mo),
                "scoreMoyen", r[2] != null ? Math.round(((Number)r[2]).doubleValue()*10.0)/10.0 : 0.0,
                "nbPassages", r[3]);
        }).toList());
    }

    // GET /api/admin/stats/quiz/scores-par-niveau
    @GetMapping("/quiz/scores-par-niveau")
    public ResponseEntity<?> getScoresParNiveau() {
        return ResponseEntity.ok(scoreRepository.findAverageScoreByNiveau().stream().map(r ->
            Map.of("niveau",     r[0] != null ? r[0].toString() : "INCONNU",
                   "scoreMoyen", r[1] != null ? Math.round(((Number)r[1]).doubleValue()*10.0)/10.0 : 0.0)
        ).toList());
    }

    // GET /api/admin/stats/progression
    @GetMapping("/progression")
    public ResponseEntity<?> getProgression() {
        return ResponseEntity.ok(scoreRepository.findUserProgressionStats().stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("userId",        r[0]);
            m.put("prenom",        r[1] != null ? r[1] : "");
            m.put("nom",           r[2] != null ? r[2] : "");
            m.put("profil",        r[3] != null ? r[3].toString() : "");
            m.put("niveau",        r[4] != null ? r[4].toString() : "");
            m.put("nbQuizzes",     r[5]);
            m.put("meilleurScore", r[6] != null ? Math.round(((Number)r[6]).doubleValue()*10.0)/10.0 : 0.0);
            m.put("scoreMoyen",    r[7] != null ? Math.round(((Number)r[7]).doubleValue()*10.0)/10.0 : 0.0);
            return m;
        }).toList());
    }

    // GET /api/admin/stats/users/age-moyen-enfants
    @GetMapping("/users/age-moyen-enfants")
    public ResponseEntity<Map<String, Object>> getAgeMoyenEnfants() {
        Double avg = userRepository.findAvgAgeEnfants();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("ageMoyen", avg != null ? Math.round(avg * 10.0) / 10.0 : null);
        return ResponseEntity.ok(result);
    }

    // GET /api/admin/stats/users/top-professions
    @GetMapping("/users/top-professions")
    public ResponseEntity<?> getTopProfessions() {
        return ResponseEntity.ok(
            userRepository.findTopProfessions().stream()
                .collect(java.util.stream.Collectors.groupingBy(
                    u -> u.getProfession() != null ? u.getProfession() : "Autre",
                    java.util.stream.Collectors.counting()
                ))
                .entrySet().stream()
                .sorted(java.util.Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(8)
                .map(e -> Map.of("profession", e.getKey(), "count", e.getValue()))
                .toList()
        );
    }

    // ══════════════════════════════════════════════
    // GET /api/admin/stats/powerbi/export
    // Export complet toutes stats en 1 seul appel REST → Power BI
    // ══════════════════════════════════════════════
    @GetMapping("/powerbi/export")
    public ResponseEntity<Map<String, Object>> getPowerBiExport() {
        Map<String, Object> export = new LinkedHashMap<>();
        LocalDateTime since = LocalDateTime.now().minusMonths(12);

        // Vue d ensemble
        Map<String, Object> ov = new LinkedHashMap<>();
        ov.put("totalUsers",    userRepository.count());
        ov.put("totalSessions", sessionRepository.count());
        ov.put("totalCours",    coursRepository.count());
        ov.put("totalQuizzes",  quizRepository.count());
        ov.put("newUsersToday", userRepository.countNewUsersToday());
        ov.put("avgScore",      scoreRepository.findAverageScore());
        export.put("overview", ov);

        export.put("usersByProfil",
            userRepository.countByProfilGrouped().stream().map(r ->
                Map.of("profil", r[0] != null ? r[0].toString() : "", "count", r[1])).toList());

        export.put("usersByNiveau",
            userRepository.countByNiveauGrouped().stream().map(r ->
                Map.of("niveau", r[0] != null ? r[0].toString() : "", "count", r[1])).toList());

        export.put("inscriptionsParMois",
            userRepository.countInscriptionsByMonth(since).stream().map(r -> {
                int y = ((Number)r[0]).intValue(), mo = ((Number)r[1]).intValue();
                return Map.of("label", String.format("%04d-%02d", y, mo), "count", r[2]);
            }).toList());

        export.put("sessionsPopulaires",
            sessionRepository.findMostPopularSessions().stream().map(r ->
                Map.of("titre", r[1] != null ? r[1] : "",
                       "niveau", r[2] != null ? r[2].toString() : "",
                       "profil", r[3] != null ? r[3].toString() : "",
                       "nbInscrits", r[4])).toList());

        export.put("completionSessions",
            sessionRepository.findSessionCompletionStats().stream().map(r -> {
                long ins = r[4] != null ? ((Number)r[4]).longValue() : 0L;
                long comp= r[5] != null ? ((Number)r[5]).longValue() : 0L;
                return Map.of("titre",   r[1] != null ? r[1] : "",
                              "niveau",  r[2] != null ? r[2].toString() : "",
                              "nbInscrits", ins, "nbCompletes", comp,
                              "tauxCompletion", ins > 0 ? Math.round(comp*100.0/ins*10.0)/10.0 : 0.0);
            }).toList());

        export.put("scoresMoyensParQuiz",
            scoreRepository.findAverageScoreByQuiz().stream().map(r ->
                Map.of("sessionTitre", r[1] != null ? r[1] : "",
                       "scoreMoyen", r[2] != null ? Math.round(((Number)r[2]).doubleValue()*10.0)/10.0 : 0.0,
                       "nbPassages", r[3])).toList());

        export.put("scoresParMois",
            scoreRepository.findScoreStatsByMonth(since).stream().map(r -> {
                int y = ((Number)r[0]).intValue(), mo = ((Number)r[1]).intValue();
                return Map.of("label", String.format("%04d-%02d", y, mo),
                              "scoreMoyen", r[2] != null ? Math.round(((Number)r[2]).doubleValue()*10.0)/10.0 : 0.0,
                              "nbPassages", r[3]);
            }).toList());

        export.put("progressionUtilisateurs",
            scoreRepository.findUserProgressionStats().stream().map(r ->
                Map.of("prenom",     r[1] != null ? r[1] : "",
                       "nom",        r[2] != null ? r[2] : "",
                       "profil",     r[3] != null ? r[3].toString() : "",
                       "niveau",     r[4] != null ? r[4].toString() : "",
                       "nbQuizzes",  r[5],
                       "scoreMoyen", r[7] != null ? Math.round(((Number)r[7]).doubleValue()*10.0)/10.0 : 0.0)
            ).toList());

        return ResponseEntity.ok(export);
    }
}