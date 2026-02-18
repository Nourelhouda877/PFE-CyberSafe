package com.example.demo.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_answers")
public class UserAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String selectedOption;

    private Boolean isCorrect;

    private String competenceType;

    private LocalDateTime dateAnswered;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "question_id")
    private Question question;

    // ======= Constructors =======
    public UserAnswer() {}

    public UserAnswer(Long id, String selectedOption, Boolean isCorrect, String competenceType,
                      LocalDateTime dateAnswered, User user, Question question) {
        this.id = id;
        this.selectedOption = selectedOption;
        this.isCorrect = isCorrect;
        this.competenceType = competenceType;
        this.dateAnswered = dateAnswered;
        this.user = user;
        this.question = question;
    }

    // ======= Getters & Setters =======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSelectedOption() {
        return selectedOption;
    }

    public void setSelectedOption(String selectedOption) {
        this.selectedOption = selectedOption;
    }

    public Boolean getIsCorrect() {
        return isCorrect;
    }

    public void setIsCorrect(Boolean isCorrect) {
        this.isCorrect = isCorrect;
    }

    public String getCompetenceType() {
        return competenceType;
    }

    public void setCompetenceType(String competenceType) {
        this.competenceType = competenceType;
    }

    public LocalDateTime getDateAnswered() {
        return dateAnswered;
    }

    public void setDateAnswered(LocalDateTime dateAnswered) {
        this.dateAnswered = dateAnswered;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public Question getQuestion() {
        return question;
    }

    public void setQuestion(Question question) {
        this.question = question;
    }
}
