package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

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
@JsonIgnoreProperties(ignoreUnknown = true)
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double score;
    private LocalDateTime datePassage;
    private String label;
    private Long sessionId;

    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    public Long getSessionId() { return sessionId; }
    public void setSessionId(Long sessionId) { this.sessionId = sessionId; }

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    @JsonIgnore
    @OneToMany(mappedBy = "score", cascade = CascadeType.ALL)
    private List<Recommandation> recommendations;

    @JsonIgnore
    @OneToOne
    @JoinColumn(name = "user_answer_id")
    private UserAnswer userAnswer;

    public Score() {}

    public Score(Long id, Double score, LocalDateTime datePassage, User user, Quiz quiz) {
        this.id = id;
        this.score = score;
        this.datePassage = datePassage;
        this.user = user;
        this.quiz = quiz;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }
    public LocalDateTime getDatePassage() { return datePassage; }
    public void setDatePassage(LocalDateTime datePassage) { this.datePassage = datePassage; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public Quiz getQuiz() { return quiz; }
    public void setQuiz(Quiz quiz) { this.quiz = quiz; }
    public List<Recommandation> getRecommendations() { return recommendations; }
    public void setRecommendations(List<Recommandation> recommendations) { this.recommendations = recommendations; }
    public UserAnswer getUserAnswer() { return userAnswer; }
    public void setUserAnswer(UserAnswer userAnswer) { this.userAnswer = userAnswer; }
}
