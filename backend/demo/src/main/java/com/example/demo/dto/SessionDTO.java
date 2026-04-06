package com.example.demo.dto;

import java.util.List;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

public class SessionDTO {
    private Long id;
    private String title;
    private String description;
    private Niveau niveau;
    private Profil profil;
    private Integer ordre;
    
    // New fields for frontend display
    private String badge;       // emoji badge: 🥉|🥈|🥇|⭐
    private String emoji;       // module emoji: 🌐|🛡️|🔑|etc
    private String accentColor; // hex color: #22d3ee
    private String tag;         // category tag: Network|Fondamentaux|etc
    private Integer xp;         // experience points

    private List<CoursDTO> cours;

    public SessionDTO() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Niveau getNiveau() { return niveau; }
    public void setNiveau(Niveau niveau) { this.niveau = niveau; }

    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }

    public Integer getOrdre() { return ordre; }
    public void setOrdre(Integer ordre) { this.ordre = ordre; }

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

    public List<CoursDTO> getCours() { return cours; }
    public void setCours(List<CoursDTO> cours) { this.cours = cours; }
}