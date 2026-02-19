package com.example.demo.controller;

import com.example.demo.entity.Score;
import com.example.demo.service.ScoreService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    private final ScoreService scoreService;

    public ScoreController(ScoreService scoreService){
        this.scoreService = scoreService;
    }

    @PostMapping
    public Score createScore(@RequestBody Score score){
        return scoreService.createScore(score);
    }

    @GetMapping("/{id}")
    public Score getScore(@PathVariable Long id){
        return scoreService.getScore(id);
    }

    @GetMapping
    public List<Score> getAllScores(){
        return scoreService.getAllScores();
    }

    @GetMapping("/user/{userId}")
    public List<Score> getScoresByUser(@PathVariable Long userId){
        return scoreService.getScoresByUserId(userId);
    }

    @DeleteMapping("/{id}")
    public void deleteScore(@PathVariable Long id){
        scoreService.deleteScore(id);
    }
}

