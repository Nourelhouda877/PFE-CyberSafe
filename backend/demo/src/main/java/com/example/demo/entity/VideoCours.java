    package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "video_cours")
public class VideoCours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String videoUrl;

    @ManyToOne
    @JoinColumn(name = "cours_id")
    private Cours cours;

    // ======= Constructors =======
    public VideoCours() {}

    public VideoCours(Long id, String videoUrl, Cours cours) {
        this.id = id;
        this.videoUrl = videoUrl;
        this.cours = cours;
    }

    // ======= Getters & Setters =======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getVideoUrl() {
        return videoUrl;
    }

    public void setVideoUrl(String videoUrl) {
        this.videoUrl = videoUrl;
    }

    public Cours getCours() {
        return cours;
    }

    public void setCours(Cours cours) {
        this.cours = cours;
    }
}
