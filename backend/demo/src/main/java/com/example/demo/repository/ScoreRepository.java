package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Score;

@Repository
public interface ScoreRepository extends JpaRepository<Score, Long> {

    List<Score> findByUserId(Long userId);

    // ✅ Vérifie si un score avec ce label existe déjà pour cet utilisateur
    boolean existsByUserIdAndLabelContaining(Long userId, String label);

    @Query("SELECT AVG(s.score) FROM Score s")
    Double findAverageScore();

    @Query("SELECT AVG(s.score) FROM Score s WHERE s.user.profil = com.example.demo.enums.Profil.ENFANT")
    Double findAverageScoreEnfant();

    @Query("SELECT AVG(s.score) FROM Score s WHERE s.user.profil = com.example.demo.enums.Profil.PROFESSIONNEL")
    Double findAverageScorePro();

    @Query("SELECT s.user.niveau, AVG(s.score) FROM Score s GROUP BY s.user.niveau")
    List<Object[]> findAverageScoreByNiveau();
}