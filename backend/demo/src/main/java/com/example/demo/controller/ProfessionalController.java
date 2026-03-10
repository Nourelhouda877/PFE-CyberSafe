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

import com.example.demo.entity.Quiz;
import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.ScoreRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.QuizService;
import com.example.demo.service.SessionService;
import com.example.demo.service.UserService;

/**
 * APIs that back the professional part of the front end.  Every method in this controller
 * requires the logged‑in user to have the PROFESSIONNEL role; Spring Security enforces that
 * with the @PreAuthorize annotation combined with method security enabled in SecurityConfig.
 *
 * Paths are prefixed with /api/professional to make it easy for the security configuration to
 * distinguish them from other APIs.
 */
@RestController
@RequestMapping("/api/professional")
public class ProfessionalController {

    private final QuizService quizService;
    private final SessionService sessionService;
    private final UserService userService;
    private final UserRepository userRepository;

    public ProfessionalController(QuizService quizService,
                                  SessionService sessionService,
                                  UserService userService,
                                  UserRepository userRepository) {
        this.quizService = quizService;
        this.sessionService = sessionService;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    /**
     * Return quizzes appropriate for a professional user with the given level (DEBUTANT / INTERMEDIAIRE / PRO).
     * Example: GET /api/professional/quiz/DEBUTANT
     */
    @GetMapping("/quiz/{niveau}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('PROFESSIONNEL')")
    public List<Quiz> getQuizForLevel(@PathVariable Niveau niveau) {
        return quizService.getQuizzesByProfilAndNiveau(Profil.PROFESSIONNEL, niveau);
    }

    /**
     * The dashboard pages filter sessions by level; the frontend will call this when rendering
     * /DashboardProDebutant, /DashboardProIntermediare, /DashboardProExpert.
     */
    @GetMapping("/dashboard/{niveau}")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('PROFESSIONNEL')")
    public List<Session> getDashboardSessions(@PathVariable Niveau niveau) {
        return sessionService.getSessionsByProfilAndNiveau(Profil.PROFESSIONNEL, niveau);
    }

    /**
     * Professionals may also submit quiz answers using the same score REST endpoint that children use.
     * Here we simply delegate to existing logic; the @PreAuthorize ensures only professionals reach it.
     */
    @PostMapping("/quiz/submit")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('PROFESSIONNEL')")
    public ResponseEntity<?> submitQuiz(Authentication authentication, @RequestBody ScoreRequest request) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).body(new ApiResponse(false, "Unauthorized"));
        }

        String email = authentication.getName();
        com.example.demo.entity.User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return ResponseEntity.status(404).body(new ApiResponse(false, "User not found"));

        int score = request.getScore() != null ? request.getScore() : 0;
        // reuse the same threshold logic from QuizController
        com.example.demo.enums.Niveau niveau;
        if (score < 50) niveau = com.example.demo.enums.Niveau.DEBUTANT;
        else if (score <= 80) niveau = com.example.demo.enums.Niveau.INTERMEDIAIRE;
        else niveau = com.example.demo.enums.Niveau.EXPERT;

        user.setNiveau(niveau);
        userRepository.save(user);

        return ResponseEntity.ok(new ApiResponse(true, "Niveau mis à jour: " + niveau.name()));
    }
}
