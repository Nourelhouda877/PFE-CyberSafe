package com.example.demo.controller;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.service.LearningService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/learning")
public class LearningController {

    private final LearningService learningService;

    public LearningController(LearningService learningService) {
        this.learningService = learningService;
    }

    @PostMapping("/general-quiz/{sessionId}/submit")
    public Map<String, Object> submitGeneralQuiz(
            @PathVariable Long sessionId,
            @RequestParam Long userId,
            @RequestBody List<AnswerDTO> answers
    ) {
        return learningService.submitGeneralQuiz(userId, answers, sessionId);
    }
}
