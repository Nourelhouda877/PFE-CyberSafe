package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Score;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

@Repository
public interface ScoreRepository extends JpaRepository<Score, Long> {

    List<Score> findByUserId(Long userId);

    // ── Count distinct completed sessions (via NORMAL quiz) for a user at a given niveau/profil ──
    @Query("SELECT COUNT(DISTINCT s.quiz.session.id) FROM Score s " +
           "WHERE s.user.id = :userId " +
           "AND s.quiz IS NOT NULL " +
           "AND s.quiz.session IS NOT NULL " +
           "AND s.quiz.session.niveau = :niveau " +
           "AND s.quiz.session.profil = :profil")
    Long countCompletedSessionsByNiveauAndProfil(
        @Param("userId") Long userId,
        @Param("niveau") Niveau niveau,
        @Param("profil") Profil profil);


    // ✅ Vérifie si un score avec ce label existe déjà pour cet utilisateur
    boolean existsByUserIdAndLabelContaining(Long userId, String label);

    // ✅ Vérifie si un score RÉUSSI (≥70%) avec ce label existe pour cet utilisateur
    // Utilise SQL natif car le JPQL COUNT > 0 → boolean est mal traduit par Hibernate 6
    @Query(value = "SELECT COUNT(*) > 0 FROM scores s " +
                   "INNER JOIN users u ON u.id = s.user_id " +
                   "WHERE u.id = :userId " +
                   "AND s.label LIKE CONCAT('%', :label, '%') " +
                   "AND s.score >= 70",
           nativeQuery = true)
    boolean existsPassingScoreByUserIdAndLabelContaining(
        @Param("userId") Long userId,
        @Param("label") String label);

    // ── Session IDs where user has submitted a session quiz (NORMAL type) ──
    // These are truly "completed" sessions
    @Query("SELECT DISTINCT s.quiz.session.id FROM Score s " +
           "WHERE s.user.id = :userId " +
           "AND s.quiz.session IS NOT NULL " +
           "AND s.quiz.type = com.example.demo.enums.QuizType.NORMAL")
    List<Long> findCompletedSessionIdsByUserId(@Param("userId") Long userId);

    // ── Session IDs stored directly in scores.session_id (without quiz) ──
    // Used by ProLevelProgressionService to detect sessions completed via saveSessionScore()
    @Query("SELECT DISTINCT s.sessionId FROM Score s WHERE s.user.id = :userId AND s.sessionId IS NOT NULL")
    List<Long> findDirectSessionIdsByUserId(@Param("userId") Long userId);

    // ── Final quiz score (PASSING ≥70%) for a given user/niveau/profil ──
    // IMPORTANT: only scores ≥70 count as "level completed"
    @Query("SELECT s FROM Score s WHERE s.user.id = :userId " +
           "AND s.quiz.type = com.example.demo.enums.QuizType.FINAL " +
           "AND s.quiz.session.niveau = :niveau " +
           "AND s.quiz.session.profil = :profil " +
           "AND s.score >= 70 " +
           "ORDER BY s.datePassage DESC")
    List<Score> findFinalQuizScores(
        @Param("userId") Long userId,
        @Param("niveau") Niveau niveau,
        @Param("profil") Profil profil);

    // ── Admin stats ──
    @Query("SELECT AVG(s.score) FROM Score s")
    Double findAverageScore();

    @Query("SELECT AVG(s.score) FROM Score s WHERE s.user.profil = com.example.demo.enums.Profil.ENFANT")
    Double findAverageScoreEnfant();

    @Query("SELECT AVG(s.score) FROM Score s WHERE s.user.profil = com.example.demo.enums.Profil.PROFESSIONNEL")
    Double findAverageScorePro();

    @Query("SELECT s.user.niveau, AVG(s.score) FROM Score s GROUP BY s.user.niveau")
    List<Object[]> findAverageScoreByNiveau();

    // Score moyen par quiz
    @Query("SELECT s.quiz.id, s.quiz.session.title, AVG(s.score), COUNT(s) " +
           "FROM Score s WHERE s.quiz IS NOT NULL " +
           "GROUP BY s.quiz.id, s.quiz.session.title ORDER BY AVG(s.score) DESC")
    List<Object[]> findAverageScoreByQuiz();

    // Scores par mois
    @Query("SELECT YEAR(s.datePassage), MONTH(s.datePassage), AVG(s.score), COUNT(s) " +
           "FROM Score s WHERE s.datePassage >= :since " +
           "GROUP BY YEAR(s.datePassage), MONTH(s.datePassage) " +
           "ORDER BY YEAR(s.datePassage), MONTH(s.datePassage)")
    List<Object[]> findScoreStatsByMonth(@Param("since") java.time.LocalDateTime since);

    // Sessions les plus populaires (par nombre d inscriptions via scores)
    @Query("SELECT s.quiz.session.id, s.quiz.session.title, COUNT(DISTINCT s.user.id) " +
           "FROM Score s WHERE s.quiz.session IS NOT NULL " +
           "GROUP BY s.quiz.session.id, s.quiz.session.title " +
           "ORDER BY COUNT(DISTINCT s.user.id) DESC")
    List<Object[]> findMostActiveSessionsByScores();

    // Progression des utilisateurs: nb users par niveau dans le temps
    @Query("SELECT s.user.id, s.user.prenom, s.user.nom, s.user.profil, s.user.niveau, " +
           "COUNT(s), MAX(s.score), AVG(s.score) " +
           "FROM Score s GROUP BY s.user.id, s.user.prenom, s.user.nom, s.user.profil, s.user.niveau")
    List<Object[]> findUserProgressionStats();
}