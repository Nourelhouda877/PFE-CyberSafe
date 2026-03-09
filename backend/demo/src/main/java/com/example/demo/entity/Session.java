package com.example.demo.entity;

import java.util.List;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Enumerated;
import jakarta.persistence.EnumType;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

@Entity
@Table(name = "sessions")
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    @Enumerated(EnumType.STRING)
    private Niveau niveau; // DEBUTANT / INTERMEDIAIRE / PRO

    private Integer ordre;

    @Enumerated(EnumType.STRING)
    private Profil profil; // ENFANT / PROFESSIONNEL

    @Column(columnDefinition = "TEXT")
    private String description;

    @OneToMany(mappedBy = "session")
    private List<Cours> coursList;

    @OneToMany(mappedBy = "session")
    private List<Quiz> quizs;

    // ======= Constructors =======
    public Session() {}

    public Session(Long id, String title, Niveau niveau, Integer ordre, Profil profil, String description) {
        this.id = id;
        this.title = title;
        this.niveau = niveau;
        this.ordre = ordre;
        this.profil = profil;
        this.description = description;
    }

    // ======= Getters & Setters =======
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public Niveau getNiveau() {
        return niveau;
    }

    public void setNiveau(Niveau niveau) {
        this.niveau = niveau;
    }

    public Integer getOrdre() {
        return ordre;
    }

    public void setOrdre(Integer ordre) {
        this.ordre = ordre;
    }

    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<Cours> getCoursList() {
        return coursList;
    }

    public void setCoursList(List<Cours> coursList) {
        this.coursList = coursList;
    }

    public List<Quiz> getQuizs() {
        return quizs;
    }

    public void setQuizs(List<Quiz> quizs) {
        this.quizs = quizs;
    }
}

