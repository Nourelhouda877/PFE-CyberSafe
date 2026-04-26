package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "scores")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double score;

    private LocalDateTime datePassage;
    private String label;

    private Long sessionId;

// + getters/setters correspondants
   public String getLabel() { return label; }
   public void setLabel(String label) { this.label = label; }

   public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }
    // Score * ---- 1 User
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // Score * ---- 1 Quiz
    @ManyToOne
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    // Score 1 ---- * Recommendation
    @OneToMany(mappedBy = "score", cascade = CascadeType.ALL)
    private List<Recommandation> recommendations;

    // Score 1 ---- 1 UserAnswer
    @OneToOne
    @JoinColumn(name = "user_answer_id")
    private UserAnswer userAnswer;

    // ===== Constructors =====
    public Score() {}

    public Score(Long id, Double score, LocalDateTime datePassage, User user, Quiz quiz) {
        this.id = id;
        this.score = score;
        this.datePassage = datePassage;
        this.user = user;
        this.quiz = quiz;
    }

    // ===== Getters & Setters =====

    public Long getId() {
        return id;
    }

    public Double getScore() {
        return score;
    }

    public LocalDateTime getDatePassage() {
        return datePassage;
    }

    public User getUser() {
        return user;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public List<Recommandation> getRecommendations() {
        return recommendations;
    }

    public UserAnswer getUserAnswer() {
        return userAnswer;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public void setDatePassage(LocalDateTime datePassage) {
        this.datePassage = datePassage;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }

    public void setRecommendations(List<Recommandation> recommendations) {
        this.recommendations = recommendations;
    }

    public void setUserAnswer(UserAnswer userAnswer) {
        this.userAnswer = userAnswer;
    }
}