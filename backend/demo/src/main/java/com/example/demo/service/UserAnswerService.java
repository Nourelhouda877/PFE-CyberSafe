package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.example.demo.entity.UserAnswer;
import com.example.demo.repository.UserAnswerRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;


@Service
public class UserAnswerService {

    private final UserAnswerRepository userAnswerRepository;

    public UserAnswerService(UserAnswerRepository userAnswerRepository){
        this.userAnswerRepository = userAnswerRepository;
    }

    // ── Sauvegarder une réponse ──
    public UserAnswer saveAnswer(UserAnswer answer){
        // ✅ Copier automatiquement le competenceTag depuis la question
        if (answer.getCompetenceType() == null && answer.getQuestion() != null 
            && answer.getQuestion().getCompetenceTag() != null) {
            answer.setCompetenceType(answer.getQuestion().getCompetenceTag());
        }
        if (answer.getDateAnswered() == null) {
            answer.setDateAnswered(LocalDateTime.now());
        }
        return userAnswerRepository.save(answer);
    }

    // ── Sauvegarder une réponse avec vérification anti-duplication ──
    public UserAnswer saveAnswerNoDuplicate(UserAnswer answer){
        // Vérifier si une réponse existe déjà pour cet utilisateur et cette question
        Optional<UserAnswer> existing = userAnswerRepository.findByUserIdAndQuestionId(
            answer.getUser().getId(),
            answer.getQuestion().getId()
        );
        
        if (existing.isPresent()) {
            // Mettre à jour l'existant
            UserAnswer existing_answer = existing.get();
            existing_answer.setSelectedOption(answer.getSelectedOption());
            existing_answer.setIsCorrect(answer.getIsCorrect());
            existing_answer.setCompetenceType(answer.getCompetenceType());
            existing_answer.setDateAnswered(LocalDateTime.now());
            return userAnswerRepository.save(existing_answer);
        }
        
        // Sinon créer une nouvelle
        answer.setDateAnswered(LocalDateTime.now());
        return userAnswerRepository.save(answer);
    }

    // ── Récupérer les réponses d'un utilisateur ──
    public List<UserAnswer> getAnswersByUser(Long userId){
        return userAnswerRepository.findByUserId(userId);
    }

    // ── Récupérer une réponse spécifique ──
    public Optional<UserAnswer> getAnswerByUserAndQuestion(Long userId, Long questionId){
        return userAnswerRepository.findByUserIdAndQuestionId(userId, questionId);
    }

    // ── Supprimer une réponse ──
    public void deleteAnswer(Long id){
        userAnswerRepository.deleteById(id);
    }
}