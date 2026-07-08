package com.example.demo.entity;

import java.time.LocalDateTime;

import com.example.demo.enums.RecommandationType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

/**
 * Entity Recommandation — TABLE EXISTANTE, colonnes LLM ajoutées.
 * Pas de nouvelle table créée.
 *
 * Clé d'unicité métier : (user, niveau, quiz_attempt)
 * → UPDATE si ligne existe, INSERT sinon.
 */
@Entity
@Table(
    name = "recommandations",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "ux_recommandation_user_niveau_attempt",
            columnNames = {"user_id", "niveau", "quiz_attempt"}
        )
    }
)
public class Recommandation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ── Champs existants (inchangés) ──────────────────────────────
    @Column(columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    private RecommandationType type;

    @ManyToOne
    @JoinColumn(name = "score_id")
    private Score score;

    @ManyToOne
    @JoinColumn(name = "user_answer_id")
    private UserAnswer userAnswer;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    // ── Nouveaux champs LLM ───────────────────────────────────────

    /** DEBUTANT / INTERMEDIAIRE / EXPERT */
    @Column(name = "niveau", length = 30)
    private String niveau;

    /** Numéro de tentative du quiz final pour ce niveau (défaut = 1) */
    @Column(name = "quiz_attempt")
    private Integer quizAttempt = 1;

    /** Analyse globale générée par le LLM */
    @Column(name = "global_analysis", columnDefinition = "TEXT")
    private String globalAnalysis;

    /** Points faibles — JSON sérialisé : ["point1","point2"] */
    @Column(name = "weak_points", columnDefinition = "TEXT")
    private String weakPoints;

    /** Corrections — JSON sérialisé : [{question,error,explanation,tip}] */
    @Column(name = "corrections", columnDefinition = "TEXT")
    private String corrections;

    /** Conseils d'amélioration — JSON sérialisé : ["conseil1"] */
    @Column(name = "improvements", columnDefinition = "TEXT")
    private String improvements;

    /** Ressources — JSON sérialisé : [{title,type,url,description,emoji}] */
    @Column(name = "resources", columnDefinition = "TEXT")
    private String resources;

    /** Explication des ressources proposées par l'IA */
    @Column(name = "resources_explanation", columnDefinition = "TEXT")
    private String resourcesExplanation;

    /** Visuels statiques (images + mind maps) — JSON sérialisé : [{type,tag,title,src,...}] */
    @Column(name = "visuals", columnDefinition = "TEXT")
    private String visuals;

    /** Explication de la section visuels */
    @Column(name = "visuals_explanation", columnDefinition = "TEXT")
    private String visualsExplanation;

    /** Message d'encouragement */
    @Column(name = "encouragement", columnDefinition = "TEXT")
    private String encouragement;

    /** Score obtenu (nb bonnes réponses) */
    @Column(name = "score_value")
    private Integer scoreValue;

    /** Total de questions du quiz */
    @Column(name = "score_total")
    private Integer scoreTotal;

    /** true si toutes les réponses étaient correctes */
    @Column(name = "is_perfect")
    private Boolean isPerfect = false;

    /** Date de génération */
    @Column(name = "generated_at")
    private LocalDateTime generatedAt;

    /** true = généré par LLM, false = fallback générique */
    @Column(name = "generated_by_llm")
    private Boolean generatedByLlm = false;

    // ── Constructors ──────────────────────────────────────────────
    public Recommandation() {}

    // ── Getters & Setters (existants) ─────────────────────────────
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public RecommandationType getType() { return type; }
    public void setType(RecommandationType type) { this.type = type; }

    public Score getScore() { return score; }
    public void setScore(Score score) { this.score = score; }

    public UserAnswer getUserAnswer() { return userAnswer; }
    public void setUserAnswer(UserAnswer userAnswer) { this.userAnswer = userAnswer; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    // ── Getters & Setters (nouveaux) ──────────────────────────────
    public String getNiveau() { return niveau; }
    public void setNiveau(String niveau) { this.niveau = niveau; }

    public Integer getQuizAttempt() { return quizAttempt; }
    public void setQuizAttempt(Integer quizAttempt) { this.quizAttempt = quizAttempt; }

    public String getGlobalAnalysis() { return globalAnalysis; }
    public void setGlobalAnalysis(String globalAnalysis) { this.globalAnalysis = globalAnalysis; }

    public String getWeakPoints() { return weakPoints; }
    public void setWeakPoints(String weakPoints) { this.weakPoints = weakPoints; }

    public String getCorrections() { return corrections; }
    public void setCorrections(String corrections) { this.corrections = corrections; }

    public String getImprovements() { return improvements; }
    public void setImprovements(String improvements) { this.improvements = improvements; }

    public String getResources() { return resources; }
    public void setResources(String resources) { this.resources = resources; }

    public String getResourcesExplanation() { return resourcesExplanation; }
    public void setResourcesExplanation(String resourcesExplanation) { this.resourcesExplanation = resourcesExplanation; }

    public String getVisuals() { return visuals; }
    public void setVisuals(String visuals) { this.visuals = visuals; }

    public String getVisualsExplanation() { return visualsExplanation; }
    public void setVisualsExplanation(String visualsExplanation) { this.visualsExplanation = visualsExplanation; }

    public String getEncouragement() { return encouragement; }
    public void setEncouragement(String encouragement) { this.encouragement = encouragement; }

    public Integer getScoreValue() { return scoreValue; }
    public void setScoreValue(Integer scoreValue) { this.scoreValue = scoreValue; }

    public Integer getScoreTotal() { return scoreTotal; }
    public void setScoreTotal(Integer scoreTotal) { this.scoreTotal = scoreTotal; }

    public Boolean getIsPerfect() { return isPerfect; }
    public void setIsPerfect(Boolean isPerfect) { this.isPerfect = isPerfect; }

    public LocalDateTime getGeneratedAt() { return generatedAt; }
    public void setGeneratedAt(LocalDateTime generatedAt) { this.generatedAt = generatedAt; }

    public Boolean getGeneratedByLlm() { return generatedByLlm; }
    public void setGeneratedByLlm(Boolean generatedByLlm) { this.generatedByLlm = generatedByLlm; }
}
