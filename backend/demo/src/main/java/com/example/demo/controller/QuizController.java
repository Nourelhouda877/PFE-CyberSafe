package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Quiz;
import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.ScoreRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.service.QuizService;

@RestController
@RequestMapping("/api/quiz")
public class QuizController {

    @Autowired
    private UserRepository userRepository;

    // constructor injection is used for QuizService, no need for @Autowired on field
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

    
}
