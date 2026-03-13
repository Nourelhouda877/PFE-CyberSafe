package com.example.demo.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "cours")
public class Cours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private Boolean obligatoire;

    @ManyToOne
    @JoinColumn(name = "session_id")
    private Session session;

    @OneToOne(mappedBy = "cours")
    private Quiz quiz;

    // ===== Constructors =====
    public Cours() {}

    public Cours(Long id, String title, Boolean obligatoire, Session session) {
        this.id = id;
        this.title = title;
        this.obligatoire = obligatoire;
        this.session = session;
    }

    // ===== Getters & Setters =====

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public Boolean getObligatoire() {
        return obligatoire;
    }

    public Session getSession() {
        return session;
    }

    public Quiz getQuiz() {
        return quiz;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setObligatoire(Boolean obligatoire) {
        this.obligatoire = obligatoire;
    }

    public void setSession(Session session) {
        this.session = session;
    }

    public void setQuiz(Quiz quiz) {
        this.quiz = quiz;
    }
}