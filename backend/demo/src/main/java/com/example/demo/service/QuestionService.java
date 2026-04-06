package com.example.demo.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.example.demo.dto.OptionDTO;
import com.example.demo.dto.QuestionDTO;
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

    // ─── DTO Methods (for Frontend) ──────────────────────────

    /**
     * Convert Option entity to OptionDTO
     */
    private OptionDTO convertOptionToDTO(Option option) {
        OptionDTO dto = new OptionDTO();
        dto.setId(option.getId());
        dto.setOptionText(option.getOptionText());
        dto.setIsCorrect(option.getIsCorrect());
        dto.setOrdre(option.getOrdre());
        return dto;
    }

    /**
     * Convert Question entity to QuestionDTO
     */
    public QuestionDTO convertToDTO(Question question) {
        QuestionDTO dto = new QuestionDTO();
        dto.setId(question.getId());
        dto.setQuestionText(question.getQuestionText());
        dto.setCompetenceTag(question.getCompetenceTag());
        dto.setOrdre(question.getOrdre());
        
        // Include options if present, sorted by ordre
        if (question.getOptions() != null && !question.getOptions().isEmpty()) {
            dto.setOptions(
                question.getOptions().stream()
                    .sorted((o1, o2) -> {
                        Integer ord1 = o1.getOrdre() != null ? o1.getOrdre() : Integer.MAX_VALUE;
                        Integer ord2 = o2.getOrdre() != null ? o2.getOrdre() : Integer.MAX_VALUE;
                        return ord1.compareTo(ord2);
                    })
                    .map(this::convertOptionToDTO)
                    .collect(Collectors.toList())
            );
        }

        return dto;
    }

    /**
     * Get all questions as DTOs
     */
    public List<QuestionDTO> getAllQuestionDTOs() {
        return questionRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Get single question as DTO
     */
    public QuestionDTO getQuestionDTOById(Long id) {
        Question question = getQuestion(id);
        return convertToDTO(question);
    }

    /**
     * Get questions by quiz ID as DTOs
     */
    public List<QuestionDTO> getQuestionDTOByQuizId(Long quizId) {
        return questionRepository.findByQuizId(quizId).stream()
            .sorted((q1, q2) -> {
                Integer o1 = q1.getOrdre() != null ? q1.getOrdre() : Integer.MAX_VALUE;
                Integer o2 = q2.getOrdre() != null ? q2.getOrdre() : Integer.MAX_VALUE;
                return o1.compareTo(o2);
            })
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
}