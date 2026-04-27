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

    // Cours complétés = user a répondu au mini-quiz d'un cours (DISTINCT pour éviter doublons)
    @Query("SELECT DISTINCT ua.question.quiz.cours.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    List<Long> findCompletedCoursIdsByUserId(@Param("userId") Long userId);

    // Sessions répondues (via cours → session)
    @Query("SELECT DISTINCT ua.question.quiz.cours.session.id FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours.session IS NOT NULL")
    List<Long> findAnsweredSessionIdsByUserId(@Param("userId") Long userId);

    // XP total: SUM des XP des cours DISTINCTS complétés (pas de doublon si quiz refait)
    @Query("SELECT COALESCE(SUM(DISTINCT ua.question.quiz.cours.xp), 0) FROM UserAnswer ua " +
           "WHERE ua.user.id = :userId AND ua.question.quiz.cours IS NOT NULL")
    Integer findTotalXpByUserId(@Param("userId") Long userId);
}