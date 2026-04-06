package com.example.demo.dto;

import java.util.List;

import com.example.demo.enums.QuizType;

public class QuizDTO {
    private Long id;
    private QuizType type;     // NORMAL | FINAL
    private Integer ordre;     // display order
    private List<QuestionDTO> questions;

    public QuizDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public QuizType getType() { return type; }
    public void setType(QuizType type) { this.type = type; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public List<QuestionDTO> getQuestions() { return questions; }
    public void setQuestions(List<QuestionDTO> questions) { this.questions = questions; }
}
