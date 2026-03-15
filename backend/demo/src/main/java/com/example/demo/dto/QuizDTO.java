package com.example.demo.dto;

import java.util.List;

public class QuizDTO {
    private Long id;
    private List<QuestionDTO> questions;

    public QuizDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public List<QuestionDTO> getQuestions() { return questions; }
    public void setQuestions(List<QuestionDTO> questions) { this.questions = questions; }
}
