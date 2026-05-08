package com.example.demo.dto;

import java.util.List;

/**
 * DTO reçu par POST /api/recommendations/generate
 *
 * Envoyé par le frontend après la fin du quiz final d'un niveau.
 */
public class LLMGenerateRequest {

    /** ID de l'utilisateur connecté */
    public Long userId;

    /** Rôle utilisateur : "ENFANT" ou "PRO" (= PROFESSIONNEL) */
    public String role;

    /** Niveau : "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT" */
    public String level;

    /** Score obtenu (nombre de bonnes réponses) */
    public int score;

    /** Total de questions du quiz */
    public int total;

    /**
     * Numéro de tentative — si l'utilisateur refait le quiz final
     * plusieurs fois, on incrémente. Défaut = 1.
     */
    public Integer quizAttempt = 1;

    /** Liste des réponses au quiz */
    public List<AnswerDetail> answers;

    // ── Inner DTO ──────────────────────────────────────────────────
    public static class AnswerDetail {
        /** Texte de la question */
        public String question;

        /** Réponse choisie par l'utilisateur */
        public String userAnswer;

        /** Bonne réponse */
        public String correctAnswer;

        /** true si la réponse est correcte */
        public boolean isCorrect;

        /** Tag de compétence (ex : "Phishing", "MotDePasse") — optionnel */
        public String competenceTag;
    }
}
