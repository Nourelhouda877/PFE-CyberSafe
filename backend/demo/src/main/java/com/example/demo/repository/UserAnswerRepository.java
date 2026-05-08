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
    // Utilisé pour ne pas répéter les questions au rechargement
    @Query("SELECT ua.question.id FROM UserAnswer ua WHERE ua.user.id = :userId AND ua.question IS NOT NULL")
    List<Long> findAnsweredQuestionIdsByUserId(@Param("userId") Long userId);

    // Cours complétés = user a répondu à TOUTES les questions du mini-quiz d'un cours
    // DISTINCT pour éviter doublons si la question est répondue plusieurs fois (anti-dup géré en service)
    @Query("SELECT DISTINCT ua.question.quiz.cours.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    List<Long> findCompletedCoursIdsByUserId(@Param("userId") Long userId);

    // Sessions répondues (via cours → session)
    @Query("SELECT DISTINCT ua.question.quiz.cours.session.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours.session IS NOT NULL")
    List<Long> findAnsweredSessionIdsByUserId(@Param("userId") Long userId);

    // XP total: SUM des XP des cours DISTINCTS complétés
    @Query("SELECT COALESCE(SUM(DISTINCT ua.question.quiz.cours.xp), 0) FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    Integer findTotalXpByUserId(@Param("userId") Long userId);
}
