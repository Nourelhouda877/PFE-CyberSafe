package com.example.demo.controller;

import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.service.LearningService;

@RestController
@RequestMapping("/api/learning")
public class LearningController {

    private final LearningService learningService;

    public LearningController(LearningService learningService) {
        this.learningService = learningService;
    }

    /**
     * POST /api/learning/general-quiz/{quizId}/submit?userId=X
     *
     * Called by DashboardEnfantDebutant, DashboardEnfantIntermediaire, DashboardEnfantExpert
     * for both session quizzes and the final level quiz.
     *
     * NEVER returns 400 — all exceptions are caught and returned as 200 with an error flag.
     */
    @PostMapping("/general-quiz/{quizId}/submit")
    public ResponseEntity<Map<String, Object>> submitGeneralQuiz(
            @PathVariable Long quizId,
            @RequestParam Long userId,
            @RequestParam(required = false, defaultValue = "false") boolean isFinal,
            @RequestBody(required = false) List<AnswerDTO> answers
    ) {
        try {
            if (answers == null) {
                answers = Collections.emptyList();
            }
            Map<String, Object> result = learningService.submitGeneralQuiz(userId, answers, quizId, isFinal);
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            // Log the real error server-side but always return 200 to the frontend
            System.err.println("[LearningController] submitGeneralQuiz ERROR: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("score", 0.0);
            fallback.put("correct", 0);
            fallback.put("total", answers != null ? answers.size() : 0);
            fallback.put("error", e.getMessage());
            fallback.put("oldNiveau", "DEBUTANT");
            fallback.put("newNiveau", "DEBUTANT");
            fallback.put("recommendedSessions", Collections.emptyList());
            fallback.put("optionalSessions", Collections.emptyList());
            return ResponseEntity.ok(fallback);
        }
    }
}
