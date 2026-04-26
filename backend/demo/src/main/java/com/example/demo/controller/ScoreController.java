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

import com.example.demo.entity.Score;
import com.example.demo.service.ScoreService;

@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    private final ScoreService scoreService;

    public ScoreController(ScoreService scoreService){
        this.scoreService = scoreService;
    }

    // ✅ Sauvegarde avec anti-duplication pour le quiz final
    @PostMapping
    public Score createScore(@RequestBody Score score){
        if (score.getLabel() != null && score.getLabel().contains("Quiz Final")) {
            return scoreService.createScoreIfNotExists(score);
        }
        return scoreService.createScore(score);
    }

    @GetMapping("/{id}")
    public Score getScore(@PathVariable Long id){
        return scoreService.getScore(id);
    }

    @GetMapping
    public List<Score> getAllScores(@RequestParam(required = false) Long userId) {
        if (userId != null) {
            return scoreService.getScoresByUserId(userId);
        }
        return scoreService.getAllScores();
    }

    @GetMapping("/user/{userId}")
    public List<Score> getScoresByUser(@PathVariable Long userId){
        return scoreService.getScoresByUserId(userId);
    }

    // ✅ Endpoint dédié : vérifie si le quiz final est déjà complété
    @GetMapping("/final-quiz-done")
    public ResponseEntity<?> isFinalQuizDone(
            @RequestParam Long userId,
            @RequestParam String label) {
        boolean done = scoreService.finalQuizAlreadyDone(userId, label);
        return ResponseEntity.ok(Map.of("done", done));
    }

    @DeleteMapping("/{id}")
    public void deleteScore(@PathVariable Long id){
        scoreService.deleteScore(id);
    }
}
