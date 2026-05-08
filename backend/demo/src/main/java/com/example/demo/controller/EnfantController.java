package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.QuizDTO;
import com.example.demo.entity.Quiz;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.ScoreRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.QuizService;

/**
 * APIs for children (profil=ENFANT). Only users with the ENFANT role can call these endpoints.
 */
@RestController
@RequestMapping("/api/enfant")
public class EnfantController {

    private final QuizService quizService;
    private final UserRepository userRepository;

    public EnfantController(QuizService quizService, UserRepository userRepository) {
        this.quizService = quizService;
        this.userRepository = userRepository;
    }

    /**
     * ✅ CORRIGÉ : Retourne List<QuizDTO> avec TOUTES les questions imbriquées
     * au lieu de List<Quiz> (entité brute sans questions chargées côté JSON).
     *
     * Endpoint appelé par le frontend EnfantQuiz.jsx :
     *   GET /api/enfant/quiz/{niveau}
     *   ex: GET /api/enfant/quiz/DEBUTANT
     *
     * La réponse est un tableau de QuizDTO, chacun contenant ses questions
     * avec leurs options. Le frontend doit faire flatMap pour obtenir
     * toutes les questions à afficher.
     */
    @GetMapping("/quiz/{niveau}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ENFANT')")
    public ResponseEntity<List<QuizDTO>> getQuizForLevel(@PathVariable Niveau niveau) {
        List<Quiz> quizzes = quizService.getQuizzesByProfilAndNiveau(Profil.ENFANT, niveau);
        List<QuizDTO> dtos = quizzes.stream()
                .map(quizService::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    /**
     * Children submit their score. The backend updates the user level
     * (DEBUTANT / INTERMEDIAIRE / EXPERT) according to score thresholds.
     *
     * Thresholds :
     *   < 50%  → DEBUTANT
     *   50-80% → INTERMEDIAIRE
     *   > 80%  → EXPERT
     */
    @PostMapping("/quiz/submit")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('ENFANT')")
    public ResponseEntity<?> submitQuiz(Authentication authentication, @RequestBody ScoreRequest request) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(new ApiResponse(false, "Unauthorized"));
        }

        String email = authentication.getName();
        com.example.demo.entity.User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return ResponseEntity.status(404).body(new ApiResponse(false, "User not found"));

        int score = request.getScore() != null ? request.getScore() : 0;
        com.example.demo.enums.Niveau niveau;
        if (score < 50) niveau = com.example.demo.enums.Niveau.DEBUTANT;
        else if (score <= 80) niveau = com.example.demo.enums.Niveau.INTERMEDIAIRE;
        else niveau = com.example.demo.enums.Niveau.EXPERT;

        user.setNiveau(niveau);
        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse(true, "Niveau mis à jour: " + niveau.name()));
    }
}
