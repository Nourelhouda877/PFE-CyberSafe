package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Score;

@Repository
public interface ScoreRepository extends JpaRepository<Score, Long> {

    List<Score> findByUserId(Long userId);
    // ✅ Vérifie si un score avec ce label existe déjà pour cet utilisateur
    boolean existsByUserIdAndLabelContaining(Long userId, String label);
    
    
}
