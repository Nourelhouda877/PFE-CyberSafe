package com.example.demo.chatbot.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * Entité représentant une paire Question-Réponse dans la base RAG.
 * L'embedding est stocké sous forme de chaîne CSV (float[]) pour MySQL.
 */
@Entity
@Table(name = "rag_entries")
public class RagEntry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Question de référence (texte original) */
    @Column(nullable = false, length = 1000)
    private String question;

    /** Réponse de référence */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String answer;

    /**
     * Embedding vectoriel de la question stocké en CSV.
     * Format: "0.12,0.34,-0.56,..."  (dimension fixe selon le modèle)
     */
    @Column(name = "question_embedding", columnDefinition = "MEDIUMTEXT")
    private String questionEmbeddingCsv;

    /** Catégorie optionnelle (ex: "phishing", "cryptographie", "réseau") */
    @Column(length = 100)
    private String category;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    // ─── Getters / Setters ───────────────────────────────────────────────────

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }

    public String getQuestion()               { return question; }
    public void setQuestion(String question)  { this.question = question; }

    public String getAnswer()                 { return answer; }
    public void setAnswer(String answer)      { this.answer = answer; }

    public String getQuestionEmbeddingCsv()   { return questionEmbeddingCsv; }
    public void setQuestionEmbeddingCsv(String csv) { this.questionEmbeddingCsv = csv; }

    public String getCategory()               { return category; }
    public void setCategory(String category)  { this.category = category; }

    public LocalDateTime getCreatedAt()       { return createdAt; }
    public void setCreatedAt(LocalDateTime dt){ this.createdAt = dt; }
}
