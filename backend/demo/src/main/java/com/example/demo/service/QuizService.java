package com.example.demo.service;

import com.example.demo.entity.Quiz;
import com.example.demo.repository.QuizRepository;
import org.springframework.stereotype.Service;

import java.util.List;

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
}

