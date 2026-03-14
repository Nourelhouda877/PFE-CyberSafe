package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.demo.entity.Option;
import com.example.demo.entity.Question;
import com.example.demo.repository.QuestionRepository;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;

    public QuestionService(QuestionRepository questionRepository){
        this.questionRepository = questionRepository;
    }

    // créer une question
    public Question createQuestion(Question question){
        return questionRepository.save(question);
    }

    // récupérer une question par id
    public Question getQuestion(Long id){
        return questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));
    }

    // récupérer toutes les questions
    public List<Question> getAllQuestions(){
        return questionRepository.findAll();
    }

    // modifier une question
    public Question updateQuestion(Long id, Question questionDetails){
        Question question = getQuestion(id);

        question.setQuestionText(questionDetails.getQuestionText());
        question.setCompetenceTag(questionDetails.getCompetenceTag());
        question.setOptions(questionDetails.getOptions());

        return questionRepository.save(question);
    }

    // supprimer une question
    public void deleteQuestion(Long id){
        questionRepository.deleteById(id);
    }

    // récupérer les questions d’un quiz
    public List<Question> getQuestionsByQuizId(Long quizId){
        return questionRepository.findByQuizId(quizId);
    }

    // récupérer l’option correcte d’une question
    public Option getCorrectOption(Long questionId){

        Question question = getQuestion(questionId);

        if(question.getOptions() == null){
            return null;
        }

        return question.getOptions()
                .stream()
                .filter(option -> Boolean.TRUE.equals(option.getIsCorrect()))
                .findFirst()
                .orElse(null);
    }
}