package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Score;
import com.example.demo.repository.ScoreRepository;

@Service
public class ScoreService {

    private final ScoreRepository scoreRepository;

    public ScoreService(ScoreRepository scoreRepository){
        this.scoreRepository = scoreRepository;
    }

    public Score createScore(Score score){
        return scoreRepository.save(score);
    }

    // ✅ Sauvegarde uniquement si ce label n'existe pas déjà pour cet utilisateur
    public Score createScoreIfNotExists(Score score) {
        if (score.getUser() == null || score.getLabel() == null) {
            return scoreRepository.save(score);
        }
        Long userId = score.getUser().getId();
        String label = score.getLabel();
        boolean alreadyExists = scoreRepository.existsByUserIdAndLabelContaining(userId, label);
        if (alreadyExists) {
            // Retourner le score existant sans créer de doublon
            return scoreRepository.findByUserId(userId).stream()
                .filter(s -> s.getLabel() != null && s.getLabel().contains(label))
                .findFirst()
                .orElse(score);
        }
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

    // ✅ Vérifie si le quiz final existe déjà pour cet utilisateur
    public boolean finalQuizAlreadyDone(Long userId, String labelKeyword) {
        return scoreRepository.existsByUserIdAndLabelContaining(userId, labelKeyword);
    }

    public void deleteScore(Long id){
        scoreRepository.deleteById(id);
    }
}
