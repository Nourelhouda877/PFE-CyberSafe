package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.QuizDTO;
import com.example.demo.entity.Quiz;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.ScoreRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.QuizService;

@RestController
@RequestMapping("/api")
public class QuizController {

    @Autowired
    private UserRepository userRepository;

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping("/submit")
    public ResponseEntity<?> submitQuiz(Authentication authentication, @RequestBody ScoreRequest request) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(new ApiResponse(false, "Unauthorized"));
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return ResponseEntity.status(404).body(new ApiResponse(false, "User not found"));

        Integer rawScore = request.getScore();
        int score = (rawScore != null) ? rawScore : 0;

        // Simple thresholds: <50 DEBUTANT, 50-80 INTERMEDIAIRE, >80 PRO
        Niveau niveau;
        if (score < 50) niveau = Niveau.DEBUTANT;
        else if (score <= 80) niveau = Niveau.INTERMEDIAIRE;
        else niveau = Niveau.EXPERT;

        user.setNiveau(niveau);
        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse(true, "Niveau mis à jour: " + niveau.name()));
    }

    @PostMapping
    public Quiz createQuiz(@RequestBody Quiz quiz) {
        return quizService.createQuiz(quiz);
    }

    @GetMapping
    public List<Quiz> getAll() {
        return quizService.getAllQuiz();
    }

    // ─── DTO Endpoints (for Frontend) ──────────────────────────

    /**
     * GET /api/quizzes?sessionId=1&coursId=1
     * Returns quizzes as DTOs with all necessary fields
     */
    @GetMapping("/quizzes")
    public ResponseEntity<List<QuizDTO>> getQuizzesBySessionAndCours(
            @RequestParam(required = false) Long sessionId,
            @RequestParam(required = false) Long coursId,
            @RequestParam(required = false) String profil,
            @RequestParam(required = false) String niveau) {

        if (profil != null && niveau != null) {
            try {
                Profil profilEnum = Profil.valueOf(profil.toUpperCase());
                Niveau niveauEnum = Niveau.valueOf(niveau.toUpperCase());
                List<Quiz> quizzes = quizService.getQuizzesByProfilAndNiveau(profilEnum, niveauEnum);
                List<QuizDTO> dtos = quizzes.stream()
                        .map(quizService::convertToDTO)
                        .collect(java.util.stream.Collectors.toList());
                return ResponseEntity.ok(dtos);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        } else if (profil != null) {
            try {
                Profil profilEnum = Profil.valueOf(profil.toUpperCase());
                List<Quiz> quizzes = quizService.getQuizzesByProfil(profilEnum);
                List<QuizDTO> dtos = quizzes.stream()
                        .map(quizService::convertToDTO)
                        .collect(java.util.stream.Collectors.toList());
                return ResponseEntity.ok(dtos);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        } else if (coursId != null) {
            return ResponseEntity.ok(quizService.getQuizDTOByCoursId(coursId));
        } else if (sessionId != null) {
            return ResponseEntity.ok(quizService.getQuizDTOBySessionId(sessionId));
        }

        return ResponseEntity.ok(quizService.getAllQuizDTOs());
    }

    /**
     * GET /api/quizzes/{id}
     * Returns a single quiz as DTO
     */
    @GetMapping("/quizzes/{id}")
    public ResponseEntity<QuizDTO> getQuizDTO(@PathVariable Long id) {
        return ResponseEntity.ok(quizService.getQuizDTOById(id));
    }
}