package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "game_cours")
public class GameCours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String gameUrl;

    @ManyToOne
    @JoinColumn(name = "cours_id")
    private Cours cours;

    // ======= Constructors =======
    public GameCours() {}

    public GameCours(Long id, String gameUrl, Cours cours) {
        this.id = id;
        this.gameUrl = gameUrl;
        this.cours = cours;
    }

    // ======= Getters & Setters =======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getGameUrl() {
        return gameUrl;
    }

    public void setGameUrl(String gameUrl) {
        this.gameUrl = gameUrl;
    }

    public Cours getCours() {
        return cours;
    }

    public void setCours(Cours cours) {
        this.cours = cours;
    }
}
