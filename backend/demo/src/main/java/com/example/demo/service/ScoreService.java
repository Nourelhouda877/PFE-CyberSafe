package com.example.demo.service;

import com.example.demo.entity.Score;
import com.example.demo.repository.ScoreRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ScoreService {

    private final ScoreRepository scoreRepository;

    public ScoreService(ScoreRepository scoreRepository){
        this.scoreRepository = scoreRepository;
    }

    public Score createScore(Score score){
        return scoreRepository.save(score);
    }

    public Score getScore(Long id){
        return scoreRepository.findById(id).orElseThrow(() -> new RuntimeException("Score not found"));
    }

    public List<Score> getAllScores(){
        return scoreRepository.findAll();
    }

    public List<Score> getScoresByUserId(Long userId){
        return scoreRepository.findByUserId(userId);
    }

    public void deleteScore(Long id){
        scoreRepository.deleteById(id);
    }
}
