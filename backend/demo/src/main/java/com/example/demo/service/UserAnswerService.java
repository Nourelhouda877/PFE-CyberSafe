package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.entity.UserAnswer;
import com.example.demo.repository.UserAnswerRepository;

@Service
public class UserAnswerService {

    private final UserAnswerRepository userAnswerRepository;

    public UserAnswerService(UserAnswerRepository userAnswerRepository) {
        this.userAnswerRepository = userAnswerRepository;
    }

    // ── Sauvegarder une réponse (simple, sans vérification) ──
    public UserAnswer saveAnswer(UserAnswer answer) {
        enrichAnswer(answer);
        return userAnswerRepository.save(answer);
    }

    /**
     * ✅ Sauvegarder une réponse avec anti-duplication
     * Si l'utilisateur a déjà répondu à cette question → met à jour
     * Sinon → crée une nouvelle réponse
     * OBLIGATOIRE pour la persistance de progression.
     */
    public UserAnswer saveAnswerNoDuplicate(UserAnswer answer) {
        if (answer.getUser() == null || answer.getQuestion() == null) {
            return saveAnswer(answer);
        }

        Optional<UserAnswer> existing = userAnswerRepository.findByUserIdAndQuestionId(
                answer.getUser().getId(),
                answer.getQuestion().getId()
        );

        if (existing.isPresent()) {
            UserAnswer existingAnswer = existing.get();
            existingAnswer.setSelectedOption(answer.getSelectedOption());
            existingAnswer.setIsCorrect(answer.getIsCorrect());
            existingAnswer.setCompetenceType(answer.getCompetenceType());
            existingAnswer.setDateAnswered(LocalDateTime.now());
            return userAnswerRepository.save(existingAnswer);
        }

        enrichAnswer(answer);
        return userAnswerRepository.save(answer);
    }

    /**
     * ✅ NOUVEAU: Retourne les IDs de questions auxquelles l'utilisateur a déjà répondu
     * Utilisé par le frontend pour restaurer la progression (skip les questions déjà faites).
     */
    public List<Long> getAnsweredQuestionIdsByUser(Long userId) {
        return userAnswerRepository.findByUserId(userId)
                .stream()
                .filter(ua -> ua.getQuestion() != null)
                .map(ua -> ua.getQuestion().getId())
                .distinct()
                .collect(Collectors.toList());
    }

    // ── Récupérer les réponses d'un utilisateur ──
    public List<UserAnswer> getAnswersByUser(Long userId) {
        return userAnswerRepository.findByUserId(userId);
    }

    /**
     * ✅ Retourne les courseTitles consultés par l'utilisateur.
     * Les consultations sont stockées avec selectedOption = "CONSULTATION|<courseTitle>"
     * Cette méthode extrait uniquement le titre (partie après le pipe).
     */
    public List<String> getConsultedCourseTitlesByUser(Long userId) {
        return userAnswerRepository.findConsultationsByUserId(userId)
                .stream()
                .map(s -> s.startsWith("CONSULTATION|") ? s.substring("CONSULTATION|".length()) : s)
                .filter(s -> !s.isBlank())
                .distinct()
                .collect(Collectors.toList());
    }

    // ── Récupérer une réponse spécifique ──
    public Optional<UserAnswer> getAnswerByUserAndQuestion(Long userId, Long questionId) {
        return userAnswerRepository.findByUserIdAndQuestionId(userId, questionId);
    }

    // ── Supprimer une réponse ──
    public void deleteAnswer(Long id) {
        userAnswerRepository.deleteById(id);
    }

    // ── Helper: enrichit la réponse avec des données manquantes ──
    private void enrichAnswer(UserAnswer answer) {
        if (answer.getCompetenceType() == null
                && answer.getQuestion() != null
                && answer.getQuestion().getCompetenceTag() != null) {
            answer.setCompetenceType(answer.getQuestion().getCompetenceTag());
        }
        if (answer.getDateAnswered() == null) {
            answer.setDateAnswered(LocalDateTime.now());
        }
    }
}
