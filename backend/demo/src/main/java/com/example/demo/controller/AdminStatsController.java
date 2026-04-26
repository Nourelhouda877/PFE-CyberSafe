package com.example.demo.controller;

import com.example.demo.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/admin/stats")
public class AdminStatsController {

    private final UserRepository userRepository;
    private final SessionRepository sessionRepository;
    private final CoursRepository coursRepository;
    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final ScoreRepository scoreRepository;

    public AdminStatsController(UserRepository userRepository,
                                SessionRepository sessionRepository,
                                CoursRepository coursRepository,
                                QuizRepository quizRepository,
                                QuestionRepository questionRepository,
                                ScoreRepository scoreRepository) {
        this.userRepository = userRepository;
        this.sessionRepository = sessionRepository;
        this.coursRepository = coursRepository;
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.scoreRepository = scoreRepository;
    }

    // GET /api/admin/stats/overview
    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers",    userRepository.count());
        stats.put("totalSessions", sessionRepository.count());
        stats.put("totalCours",    coursRepository.count());
        stats.put("totalQuizzes",  quizRepository.count());
        stats.put("totalQuestions",questionRepository.count());
        stats.put("totalScores",   scoreRepository.count());

        // Users by profil
        long enfants = userRepository.findAll().stream()
            .filter(u -> u.getProfil() != null && u.getProfil().name().equals("ENFANT"))
            .count();
        long pros = userRepository.findAll().stream()
            .filter(u -> u.getProfil() != null && u.getProfil().name().equals("PROFESSIONNEL"))
            .count();
        stats.put("enfants", enfants);
        stats.put("professionnels", pros);

        return ResponseEntity.ok(stats);
    }

    // GET /api/admin/stats/users
    @GetMapping("/users")
    public ResponseEntity<?> getUserStats() {
        return ResponseEntity.ok(userRepository.findAll().stream()
            .map(u -> Map.of(
                "id", u.getId(),
                "email", u.getEmail() != null ? u.getEmail() : "",
                "prenom", u.getPrenom() != null ? u.getPrenom() : "",
                "nom", u.getNom() != null ? u.getNom() : "",
                "profil", u.getProfil() != null ? u.getProfil().name() : "",
                "niveau", u.getNiveau() != null ? u.getNiveau().name() : "",
                "role", u.getRole() != null ? u.getRole().name() : ""
            )).toList());
    }
}