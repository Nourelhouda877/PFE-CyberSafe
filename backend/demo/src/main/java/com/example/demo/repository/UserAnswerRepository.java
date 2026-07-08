package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.UserAnswer;

@Repository
public interface UserAnswerRepository extends JpaRepository<UserAnswer, Long> {

    List<UserAnswer> findByUserId(Long userId);

    Optional<UserAnswer> findByUserIdAndQuestionId(Long userId, Long questionId);

    // ✅ IDs de questions déjà répondues par l'utilisateur
    @Query("SELECT ua.question.id FROM UserAnswer ua WHERE ua.user.id = :userId AND ua.question IS NOT NULL")
    List<Long> findAnsweredQuestionIdsByUserId(@Param("userId") Long userId);

    // Cours complétés
    @Query("SELECT DISTINCT ua.question.quiz.cours.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    List<Long> findCompletedCoursIdsByUserId(@Param("userId") Long userId);

    // ✅ Cours consultés (type CONSULTATION — pas liés à une question BDD)
    // Le courseTitle est encodé dans selectedOption sous la forme "CONSULTATION|<courseTitle>"
    @Query("SELECT ua.selectedOption FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.selectedOption LIKE 'CONSULTATION|%'")
    List<String> findConsultationsByUserId(@Param("userId") Long userId);

    // Sessions répondues (via cours → session)
    @Query("SELECT DISTINCT ua.question.quiz.cours.session.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours.session IS NOT NULL")
    List<Long> findAnsweredSessionIdsByUserId(@Param("userId") Long userId);

    // XP total
    @Query("SELECT COALESCE(SUM(DISTINCT ua.question.quiz.cours.xp), 0) FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    Integer findTotalXpByUserId(@Param("userId") Long userId);

    // ── AGRÉGATION PAR NIVEAU — couvre TOUS les chemins possibles ──────────────
    //
    // Schéma des relations dans la BDD :
    //   Chemin A (quiz de cours/session normale) :
    //     UserAnswer → Question → Quiz → Cours → Session [niveau, profil]
    //
    //   Chemin B (quiz final de niveau, attaché directement à la session) :
    //     UserAnswer → Question → Quiz → Session [niveau, profil]
    //     (Quiz.cours IS NULL, Quiz.session IS NOT NULL, Quiz.type = FINAL)
    //
    //   Chemin C (quiz final de session, lui aussi attaché à Quiz.session) :
    //     UserAnswer → Question → Quiz → Session [niveau, profil]
    //     (Quiz.cours IS NULL, Quiz.session IS NOT NULL, Quiz.type = NORMAL)
    //
    // La requête couvre les trois chemins avec DISTINCT pour éviter les doublons.
    // ───────────────────────────────────────────────────────────────────────────

    /**
     * Récupère TOUTES les réponses d'un utilisateur pour un niveau donné,
     * tous quiz confondus (quiz de cours, quiz final de session, quiz final de niveau).
     *
     * Utilisé par LLMRecommendationService pour agréger les erreurs complètes
     * avant de générer la recommandation IA consolidée.
     */
    @Query("SELECT DISTINCT ua FROM UserAnswer ua " +
           "JOIN ua.question q " +
           "JOIN q.quiz qz " +
           "WHERE ua.user.id = :userId " +
           "AND (" +
           // Chemin A : quiz lié via Cours → Session
           "  (qz.cours IS NOT NULL " +
           "   AND qz.cours.session IS NOT NULL " +
           "   AND qz.cours.session.niveau = :niveau " +
           "   AND qz.cours.session.profil = :profil) " +
           "  OR " +
           // Chemin B/C : quiz lié directement à la Session
           "  (qz.cours IS NULL " +
           "   AND qz.session IS NOT NULL " +
           "   AND qz.session.niveau = :niveau " +
           "   AND qz.session.profil = :profil) " +
           ")")
    List<UserAnswer> findByUserIdAndNiveauAndProfil(
            @Param("userId") Long userId,
            @Param("niveau") com.example.demo.enums.Niveau niveau,
            @Param("profil") com.example.demo.enums.Profil profil);

    /**
     * Récupère uniquement les réponses INCORRECTES pour un utilisateur sur un niveau.
     * Même couverture des trois chemins que findByUserIdAndNiveauAndProfil.
     *
     * Optimisation : filtre en base plutôt qu'en Java pour réduire la charge réseau.
     */
    @Query("SELECT DISTINCT ua FROM UserAnswer ua " +
           "JOIN ua.question q " +
           "JOIN q.quiz qz " +
           "WHERE ua.user.id = :userId " +
           "AND ua.isCorrect = false " +
           "AND (" +
           "  (qz.cours IS NOT NULL " +
           "   AND qz.cours.session IS NOT NULL " +
           "   AND qz.cours.session.niveau = :niveau " +
           "   AND qz.cours.session.profil = :profil) " +
           "  OR " +
           "  (qz.cours IS NULL " +
           "   AND qz.session IS NOT NULL " +
           "   AND qz.session.niveau = :niveau " +
           "   AND qz.session.profil = :profil) " +
           ")")
    List<UserAnswer> findIncorrectByUserIdAndNiveauAndProfil(
            @Param("userId") Long userId,
            @Param("niveau") com.example.demo.enums.Niveau niveau,
            @Param("profil") com.example.demo.enums.Profil profil);

    /**
     * Compte le nombre de réponses d'un utilisateur pour un niveau donné.
     * Utile pour un check rapide avant de déclencher la génération Gemini.
     */
    @Query("SELECT COUNT(DISTINCT ua.id) FROM UserAnswer ua " +
           "JOIN ua.question q " +
           "JOIN q.quiz qz " +
           "WHERE ua.user.id = :userId " +
           "AND (" +
           "  (qz.cours IS NOT NULL " +
           "   AND qz.cours.session IS NOT NULL " +
           "   AND qz.cours.session.niveau = :niveau " +
           "   AND qz.cours.session.profil = :profil) " +
           "  OR " +
           "  (qz.cours IS NULL " +
           "   AND qz.session IS NOT NULL " +
           "   AND qz.session.niveau = :niveau " +
           "   AND qz.session.profil = :profil) " +
           ")")
    long countByUserIdAndNiveauAndProfil(
            @Param("userId") Long userId,
            @Param("niveau") com.example.demo.enums.Niveau niveau,
            @Param("profil") com.example.demo.enums.Profil profil);
}
