package com.example.demo.entity;

import com.example.demo.enums.RecommandationType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "recommandations")
public class Recommandation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String content; // texte de la recommandation

    @Enumerated(EnumType.STRING)
    private RecommandationType type;

    // Relation avec Score : plusieurs recommandations peuvent être liées à un score
    @ManyToOne
    @JoinColumn(name = "score_id")
    private Score score;

    // Relation avec UserAnswer : plusieurs recommandations peuvent être générées par une réponse
    @ManyToOne
    @JoinColumn(name = "user_answer_id")
    private UserAnswer userAnswer;

    // Relation avec User : chaque recommandation peut aussi être liée directement à un utilisateur
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // ======= Constructors =======
    public Recommandation() {}

    public Recommandation(Long id, String content, RecommandationType type,
                          Score score, UserAnswer userAnswer, User user) {
        this.id = id;
        this.content = content;
        this.type = type;
        this.score = score;
        this.userAnswer = userAnswer;
        this.user = user;
    }

    // ======= Getters & Setters =======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public RecommandationType getType() {
        return type;
    }

    public void setType(RecommandationType type) {
        this.type = type;
    }

    public Score getScore() {
        return score;
    }

    public void setScore(Score score) {
        this.score = score;
    }

    public UserAnswer getUserAnswer() {
        return userAnswer;
    }

    public void setUserAnswer(UserAnswer userAnswer) {
        this.userAnswer = userAnswer;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}