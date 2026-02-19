package com.example.demo.dto;


public class AnswerDTO {

    private Long questionId;
    private int answerOption; // 1,2,3,4

    // ✅ Constructeur vide
    public AnswerDTO() {
    }

    // ✅ Constructeur avec paramètres
    public AnswerDTO(Long questionId, int answerOption) {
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

    public int getAnswerOption() {
        return answerOption;
    }

    public void setAnswerOption(int answerOption) {
        this.answerOption = answerOption;
    }
}


