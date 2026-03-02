package com.example.demo.controller;

import com.example.demo.dto.AnswerDTO;
import com.example.demo.service.ChildLearningService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/child-learning")
public class ChildLearningController {

    private final ChildLearningService childLearningService;

    public ChildLearningController(ChildLearningService childLearningService) {
        this.childLearningService = childLearningService;
    }

    @PostMapping("/submit-quiz")
    public Map<String, Object> submitQuiz(
            @RequestParam Long userId,
            @RequestBody List<AnswerDTO> answers
    ) {
        return childLearningService.submitChildQuiz(userId, answers);
    }
}