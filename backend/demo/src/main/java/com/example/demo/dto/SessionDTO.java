package com.example.demo.dto;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import java.util.List;

public class SessionDTO {
    private Long id;
    private String title;
    private String description;
    private Niveau niveau;
    private Profil profil;
    private Integer ordre;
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

    public List<CoursDTO> getCours() { return cours; }
    public void setCours(List<CoursDTO> cours) { this.cours = cours; }
}