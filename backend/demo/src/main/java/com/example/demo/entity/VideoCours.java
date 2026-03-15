    package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "video_cours")
public class VideoCours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String videoUrl;
    private String videoTitre;

    @Column(columnDefinition = "TEXT")
    private String videoDesc;

    @ManyToOne
    @JoinColumn(name = "cours_id")
    private Cours cours;

    // ======= Constructors =======
    public VideoCours() {}

    public VideoCours(Long id, String videoUrl, String videoTitre, String videoDesc, Cours cours) {
        this.id = id;
        this.videoUrl = videoUrl;
        this.videoTitre = videoTitre;
        this.videoDesc = videoDesc;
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
    public String getVideoTitre() { return videoTitre; }
    public void setVideoTitre(String videoTitre) { this.videoTitre = videoTitre; }

    public String getVideoDesc() { return videoDesc; }
    public void setVideoDesc(String videoDesc) { this.videoDesc = videoDesc; }
}
