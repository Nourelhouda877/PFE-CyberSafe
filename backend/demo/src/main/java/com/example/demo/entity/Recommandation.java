package com.example.demo.entity;

import com.example.demo.enums.RecommandationType;

import jakarta.persistence.*;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;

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


    @OneToOne
    @JoinColumn(name = "score_id")
    private Score score;

    // ======= Constructors =======
    public Recommandation() {}

    public Recommandation(Long id, String content, RecommandationType type, Score score) {
        this.id = id;
        this.content = content;
        this.type = type;
        this.score = score;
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
}
