package com.example.demo.dto;

import com.example.demo.enums.Niveau;
import java.util.List;

public class NiveauResponse {

    private Niveau niveau;
    private List<String> recommendedSessions;
    // nombre de bonnes réponses / total * 100

    // ✅ Constructeur vide
    public NiveauResponse() {
    }

    // ✅ Constructeur avec paramètres
    public NiveauResponse(Niveau niveau, List<String> recommendedSessions) {
        this.niveau = niveau;
        this.recommendedSessions = recommendedSessions;
    }

    // ✅ Getters et Setters

    public Niveau getNiveau() {
        return niveau;
    }

    public void setNiveau(Niveau niveau) {
        this.niveau = niveau;
    }

    public List<String> getRecommendedSessions() {
        return recommendedSessions;
    }

    public void setRecommendedSessions(List<String> recommendedSessions) {
        this.recommendedSessions = recommendedSessions;
    }

}

