package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "text_cours")
public class TextCours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(columnDefinition = "LONGTEXT")
    private String content;

    @ManyToOne
    @JoinColumn(name = "cours_id")
    private Cours cours;

    // ======= Constructors =======
    public TextCours() {}

    public TextCours(Long id, String content, Cours cours) {
        this.id = id;
        this.content = content;
        this.cours = cours;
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

    public Cours getCours() {
        return cours;
    }

    public void setCours(Cours cours) {
        this.cours = cours;
    }
}
