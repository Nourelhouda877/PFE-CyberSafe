package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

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


    // ✅ Vérifie si un score avec ce label existe déjà pour cet utilisateur
    boolean existsByUserIdAndLabelContaining(Long userId, String label);

    // ── Session IDs where user has submitted a session quiz (NORMAL type) ──
    // These are truly "completed" sessions
    @Query("SELECT DISTINCT s.quiz.session.id FROM Score s " +
           "WHERE s.user.id = :userId " +
           "AND s.quiz.session IS NOT NULL " +
           "AND s.quiz.type = com.example.demo.enums.QuizType.NORMAL")
    List<Long> findCompletedSessionIdsByUserId(@Param("userId") Long userId);

    // ── Final quiz score for a given user/niveau/profil ──
    @Query("SELECT s FROM Score s WHERE s.user.id = :userId " +
           "AND s.quiz.type = com.example.demo.enums.QuizType.FINAL " +
           "AND s.quiz.session.niveau = :niveau " +
           "AND s.quiz.session.profil = :profil " +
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