package com.example.demo.dto;

import java.util.List;

/**
 * DTO reçu par POST /api/recommendations/generate
 * Contient les résultats complets d'un quiz (session ou final).
 */
public class QuizResultRequest {

    public Long userId;

    /** "ENFANT" | "PROFESSIONNEL" */
    public String userRole;

    /** "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT" */
    public String niveau;

    /** "SESSION" | "FINAL" */
    public String quizType;

    /** Titre de la session (optionnel) */
    public String sessionTitle;

    /** Nombre de bonnes réponses */
    public int score;

    /** Total de questions */
    public int total;

    /** Détail de chaque question */
    public List<QuestionResult> questions;

    // ── Classe imbriquée ────────────────────────────────────────────────────
    public static class QuestionResult {
        public String questionText;
        public String userAnswer;
        public String correctAnswer;
        public boolean isCorrect;
        public String competenceTag;   // Ex: "Phishing", "MotDePasse", etc.
    }
}
