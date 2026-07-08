package com.example.demo.entity;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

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

    // New fields for dynamic content
    private String badge;        // emoji badge: 🥉|🥈|🥇|⭐
    private String emoji;        // module emoji: 🌐|🛡️|🔑|etc
    private String accentColor;  // hex color: #22d3ee
    private String tag;          // category tag: Network|Fondamentaux|etc
    private Integer xp;          // experience points

    // Relation 1:N avec Cours
    @JsonIgnore
    @OneToMany(mappedBy = "session")
    private List<Cours> coursList;

    // Relation 1:N avec Quiz
    @JsonIgnore
    @OneToMany(mappedBy = "session")
    private List<Quiz> quizs;

    // Relation N:M avec User (les utilisateurs qui suivent cette session)
    
    @JsonIgnore
    @ManyToMany
    @JoinTable(
        name = "user_sessions",
        joinColumns = @JoinColumn(name = "session_id"),
        inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private Set<User> users = new HashSet<>();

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
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public Niveau getNiveau() { return niveau; }
    public void setNiveau(Niveau niveau) { this.niveau = niveau; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public List<Cours> getCoursList() { return coursList; }
    public void setCoursList(List<Cours> coursList) { this.coursList = coursList; }

    public List<Quiz> getQuizs() { return quizs; }
    public void setQuizs(List<Quiz> quizs) { this.quizs = quizs; }

    public Set<User> getUsers() { return users; }
    public void setUsers(Set<User> users) { this.users = users; }

    public String getBadge() { return badge; }
    public void setBadge(String badge) { this.badge = badge; }

    public String getEmoji() { return emoji; }
    public void setEmoji(String emoji) { this.emoji = emoji; }

    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String accentColor) { this.accentColor = accentColor; }

    public String getTag() { return tag; }
    public void setTag(String tag) { this.tag = tag; }

    public Integer getXp() { return xp; }
    public void setXp(Integer xp) { this.xp = xp; }
}