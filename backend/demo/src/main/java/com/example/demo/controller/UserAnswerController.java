package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.UserAnswer;
import com.example.demo.service.UserAnswerService;

@RestController
@RequestMapping("/api/user-answers")
public class UserAnswerController {

    private final UserAnswerService userAnswerService;

    public UserAnswerController(UserAnswerService userAnswerService) {
        this.userAnswerService = userAnswerService;
    }

    /**
     * ✅ FIX: Utilise saveAnswerNoDuplicate au lieu de saveAnswer
     * → si l'utilisateur a déjà répondu à cette question, on met à jour
     *   sans créer de doublon → la progression est idempotente.
     */
    @PostMapping
    public ResponseEntity<UserAnswer> saveAnswer(@RequestBody UserAnswer answer) {
        UserAnswer saved = userAnswerService.saveAnswerNoDuplicate(answer);
        return ResponseEntity.ok(saved);
    }

    /**
     * ✅ NOUVEAU: Vérifie si l'utilisateur a déjà répondu à une question
     * GET /api/user-answers/check?userId=1&questionId=5
     * → utilisé par le frontend pour ne pas répéter les questions déjà répondues.
     */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> checkAnswer(
            @RequestParam Long userId,
            @RequestParam Long questionId) {
        return userAnswerService.getAnswerByUserAndQuestion(userId, questionId)
                .map(ua -> ResponseEntity.ok(Map.<String, Object>of(
                        "answered", true,
                        "isCorrect", Boolean.TRUE.equals(ua.getIsCorrect()),
                        "selectedOption", ua.getSelectedOption() != null ? ua.getSelectedOption() : ""
                )))
                .orElse(ResponseEntity.ok(Map.of("answered", false)));
    }

    /**
     * ✅ NOUVEAU: Retourne toutes les réponses d'un utilisateur (pour restaurer la progression)
     * GET /api/user-answers/user/{userId}/questions
     * → liste les IDs de questions déjà répondues → le frontend skip ces questions.
     */
    @GetMapping("/user/{userId}/questions")
    public ResponseEntity<List<UserAnswer>> getAnsweredQuestionIds(@PathVariable Long userId) {
        List<UserAnswer> ids = userAnswerService.getAnswersByUser(userId);
        return ResponseEntity.ok(ids);
    }

    @GetMapping("/user/{userId}")
    public List<UserAnswer> getAnswersByUser(@PathVariable Long userId) {
        return userAnswerService.getAnswersByUser(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteAnswer(@PathVariable Long id) {
        userAnswerService.deleteAnswer(id);
    }
}

