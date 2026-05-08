package com.example.demo.service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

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

    public Score createScoreIfBetter(Score score) {
        if (score.getUser() == null || score.getLabel() == null) {
            return scoreRepository.save(score);
        }

        Long userId = score.getUser().getId();
        String label = score.getLabel();

        Score existingScore = scoreRepository.findByUserId(userId).stream()
            .filter(s -> s.getLabel() != null && s.getLabel().contains(label))
            .findFirst()
            .orElse(null);

        if (existingScore == null) {
            return scoreRepository.save(score);
        }

        double existingValue = existingScore.getScore() != null ? existingScore.getScore() : 0.0;
        double newValue      = score.getScore()        != null ? score.getScore()        : 0.0;

        if (newValue > existingValue) {
            existingScore.setScore(newValue);
            existingScore.setDatePassage(score.getDatePassage() != null
                    ? score.getDatePassage()
                    : java.time.LocalDateTime.now());
            if (score.getQuiz() != null) {
                existingScore.setQuiz(score.getQuiz());
            }
            return scoreRepository.save(existingScore);
        }

        return existingScore;
    }

    @Deprecated
    public Score createScoreIfNotExists(Score score) {
        return createScoreIfBetter(score);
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

    public boolean finalQuizAlreadyDone(Long userId, String labelKeyword) {
        return scoreRepository.existsByUserIdAndLabelContaining(userId, labelKeyword);
    }

    /**
     * ✅ Retourne les IDs de sessions complétées par l'utilisateur.
     * Combine deux sources :
     *  1. Via quiz → session (scores avec quiz lié à une session)
     *  2. Via session_id direct (scores sans quiz mais avec sessionId stocké)
     */
    public List<Long> getCompletedSessionIds(Long userId) {
        try {
            List<Long> viaQuiz    = scoreRepository.findCompletedSessionIdsByUserId(userId);
            List<Long> viaDirect  = scoreRepository.findDirectSessionIdsByUserId(userId);
            return Stream.concat(viaQuiz.stream(), viaDirect.stream())
                    .distinct()
                    .collect(Collectors.toList());
        } catch (Exception e) {
            System.err.println("[ScoreService] getCompletedSessionIds error: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public void deleteScore(Long id){
        scoreRepository.deleteById(id);
    }
}

