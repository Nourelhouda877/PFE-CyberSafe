package com.example.demo.dto;


import java.util.List;

public class MiniQuizSubmission {

    private Long userId;
    private List<AnswerDTO> answers;

    // ✅ Constructeur vide
    public MiniQuizSubmission() {
    }

    // ✅ Constructeur avec paramètres
    public MiniQuizSubmission(Long userId, List<AnswerDTO> answers) {
        this.userId = userId;
        this.answers = answers;
    }

    // ✅ Getters et Setters

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public List<AnswerDTO> getAnswers() {
        return answers;
    }

    public void setAnswers(List<AnswerDTO> answers) {
        this.answers = answers;
    }
}

