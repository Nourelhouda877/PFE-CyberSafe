package com.example.demo.dto;

/**
 * DTO reçu par POST /api/recommendations/generate-for-level
 *
 * Envoyé par le frontend immédiatement après la validation
 * du quiz FINAL d'un niveau. Déclenche l'agrégation de toutes
 * les UserAnswers du niveau et la génération LLM consolidée.
 */
public class LevelRecommendationRequest {

    /** ID de l'utilisateur connecté */
    public Long userId;

    /**
     * Rôle utilisateur : "ENFANT" ou "PROFESSIONNEL"
     * Utilisé pour adapter le ton Gemini.
     */
    public String role;

    /**
     * Niveau du quiz final validé : "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
     */
    public String level;

    /**
     * Numéro de tentative du quiz final (incrémenté si l'utilisateur
     * repasse le quiz final plusieurs fois). Défaut = 1.
     */
    public Integer quizAttempt = 1;
}
