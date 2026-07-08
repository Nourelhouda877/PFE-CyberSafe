package com.example.demo.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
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
    private String type;   // "text" / "video" / "game"
    private Integer xp;
    private Integer ordre;

    private String duration;     // "5 min", "7 min", etc.

    @Column(length = 500)
    private String videoUrl;     // YouTube embed URL

    @Column(columnDefinition = "TEXT")
    private String description;  // course description

    @Column(columnDefinition = "JSON")
    private String content;      // JSON structured content for text courses

    @ManyToOne
    @JoinColumn(name = "session_id")
    private Session session;

    @JsonIgnore  // ← CORRECTION : évite la boucle circulaire Cours → Quiz → Cours → ...
    @OneToOne(mappedBy = "cours", fetch = FetchType.LAZY)
    private Quiz quiz;

    // ===== Constructors =====
    public Cours() {}

    public Cours(Long id, String title, Boolean obligatoire, String type, Integer xp, Integer ordre, Session session) {
        this.id = id;
        this.title = title;
        this.obligatoire = obligatoire;
        this.type = type;
        this.xp = xp;
        this.ordre = ordre;
        this.session = session;
    }

    // ===== Getters & Setters =====
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Boolean getObligatoire() { return obligatoire; }
    public void setObligatoire(Boolean obligatoire) { this.obligatoire = obligatoire; }

    public Session getSession() { return session; }
    public void setSession(Session session) { this.session = session; }

    public Quiz getQuiz() { return quiz; }
    public void setQuiz(Quiz quiz) { this.quiz = quiz; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
}
