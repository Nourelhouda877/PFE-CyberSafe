package com.example.demo.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.dto.QuizDTO;
import com.example.demo.entity.Quiz;
import com.example.demo.repository.QuizRepository;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionService questionService;

    public QuizService(QuizRepository quizRepository, QuestionService questionService){
        this.quizRepository = quizRepository;
        this.questionService = questionService;
    }

    public Quiz createQuiz(Quiz quiz){
        return quizRepository.save(quiz);
    }

    public Quiz getQuiz(Long id){
        return quizRepository.findById(id).orElseThrow(() -> new RuntimeException("Quiz not found"));
    }

    public List<Quiz> getAllQuiz(){
        return quizRepository.findAll();
    }

    public Quiz updateQuiz(Quiz quiz){
        return quizRepository.save(quiz);
    }

    public void deleteQuiz(Long id){
        quizRepository.deleteById(id);
    }

    public List<Quiz> getQuizByCoursId(Long coursId){
        return quizRepository.findByCoursId(coursId);
    }

    /**
     * Return all quizzes whose parent session matches the given profil and niveau.
     * This supports the professional/enfant front‑end pages that query by user level.
     */
    public List<Quiz> getQuizzesByProfilAndNiveau(com.example.demo.enums.Profil profil,
                                                  com.example.demo.enums.Niveau niveau){
        return quizRepository.findBySessionProfilAndSessionNiveau(profil, niveau);
    }

    public List<Quiz> getQuizzesByProfil(com.example.demo.enums.Profil profil) {
        return quizRepository.findBySessionProfil(profil);
    }

    // ─── DTO Methods (for Frontend) ──────────────────────────

    /**
     * Convert Quiz entity to QuizDTO
     */
    public QuizDTO convertToDTO(Quiz quiz) {
        QuizDTO dto = new QuizDTO();
        dto.setId(quiz.getId());
        dto.setType(quiz.getType());
        dto.setOrdre(quiz.getOrdre());
        
        // Include questions if present
        if (quiz.getQuestions() != null && !quiz.getQuestions().isEmpty()) {
            dto.setQuestions(
                quiz.getQuestions().stream()
                    .sorted((q1, q2) -> {
                        Integer o1 = q1.getOrdre() != null ? q1.getOrdre() : Integer.MAX_VALUE;
                        Integer o2 = q2.getOrdre() != null ? q2.getOrdre() : Integer.MAX_VALUE;
                        return o1.compareTo(o2);
                    })
                    .map(questionService::convertToDTO)
                    .collect(Collectors.toList())
            );
        }

        return dto;
    }

    /**
     * Get all quizzes as DTOs
     */
    public List<QuizDTO> getAllQuizDTOs() {
        return quizRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Get single quiz as DTO
     */
    public QuizDTO getQuizDTOById(Long id) {
        Quiz quiz = getQuiz(id);
        return convertToDTO(quiz);
    }

    /**
     * Get quizzes by course ID as DTOs
     */
    public List<QuizDTO> getQuizDTOByCoursId(Long coursId) {
        return quizRepository.findByCoursId(coursId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Get quizzes by session ID as DTOs
     */
    public List<QuizDTO> getQuizDTOBySessionId(Long sessionId) {
        return quizRepository.findBySessionId(sessionId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
}



