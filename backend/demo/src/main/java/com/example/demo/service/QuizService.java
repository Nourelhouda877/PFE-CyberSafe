package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Quiz;
import com.example.demo.repository.QuizRepository;

@Service
public class QuizService {

    private final QuizRepository quizRepository;

    public QuizService(QuizRepository quizRepository){
        this.quizRepository = quizRepository;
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
}

