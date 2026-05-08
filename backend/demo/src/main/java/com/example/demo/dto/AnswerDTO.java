package com.example.demo.dto;


public class AnswerDTO {

    private Long questionId;
    private Long answerOption; // ID de l'option sélectionnée (Long pour correspondre à Option.id)

    // ✅ Constructeur vide
    public AnswerDTO() {
    }

    // ✅ Constructeur avec paramètres
    public AnswerDTO(Long questionId, Long answerOption) {
        this.questionId = questionId;
        this.answerOption = answerOption;
    }

    // ✅ Getters et Setters

    public Long getQuestionId() {
        return questionId;
    }

    public void setQuestionId(Long questionId) {
        this.questionId = questionId;
    }

    public Long getAnswerOption() {
        return answerOption;
    }

    public void setAnswerOption(Long answerOption) {
        this.answerOption = answerOption;
    }
}


