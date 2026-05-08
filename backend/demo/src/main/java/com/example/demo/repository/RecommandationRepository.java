package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Recommandation;

/**
 * Repository Recommandation — méthodes existantes + nouvelles pour la logique LLM.
 * REMPLACE l'ancien RecommandationRepository.
 */
@Repository
public interface RecommandationRepository extends JpaRepository<Recommandation, Long> {

    // ── Méthodes existantes (inchangées) ─────────────────────────
    List<Recommandation> findByUserId(Long userId);
    void deleteByUserId(Long userId);

    // ── Nouvelles méthodes pour logique UPDATE / no-duplicate ────

    /**
     * Cherche la recommandation LLM pour un user + niveau + tentative.
     * Si elle existe → on UPDATE, sinon → INSERT.
     */
    Optional<Recommandation> findByUserIdAndNiveauAndQuizAttempt(
            Long userId, String niveau, Integer quizAttempt);

    /**
     * Vérifie rapidement si AU MOINS UNE recommandation existe pour ce user + niveau.
     * Utilisé comme garde principale : si true → jamais de régénération Gemini,
     * quelle que soit la tentative envoyée par le frontend.
     */
    @Query("SELECT COUNT(r) > 0 FROM Recommandation r " +
           "WHERE r.user.id = :userId AND r.niveau = :niveau")
    boolean existsByUserIdAndNiveau(
            @Param("userId") Long userId, @Param("niveau") String niveau);

    /**
     * Toutes les recommandations LLM d'un user pour un niveau donné.
     * Utile pour l'historique / revision.
     */
    List<Recommandation> findByUserIdAndNiveauOrderByQuizAttemptDesc(
            Long userId, String niveau);

    /**
     * Toutes les reco LLM d'un user (triées du plus récent au plus ancien).
     */
    @Query("SELECT r FROM Recommandation r WHERE r.user.id = :userId " +
           "AND r.niveau IS NOT NULL ORDER BY r.generatedAt DESC")
    List<Recommandation> findLLMRecommandationsByUserId(@Param("userId") Long userId);

    /**
     * La dernière recommandation LLM pour user + niveau.
     */
    @Query("SELECT r FROM Recommandation r WHERE r.user.id = :userId " +
           "AND r.niveau = :niveau ORDER BY r.quizAttempt DESC")
    List<Recommandation> findLatestByUserIdAndNiveau(
            @Param("userId") Long userId, @Param("niveau") String niveau);
}

