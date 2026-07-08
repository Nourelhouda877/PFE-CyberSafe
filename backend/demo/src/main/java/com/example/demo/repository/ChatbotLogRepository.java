package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.ChatbotLog;
import com.example.demo.entity.User;

@Repository
public interface ChatbotLogRepository extends JpaRepository<ChatbotLog, Long> {

    // Récupère les 50 derniers messages d'un utilisateur, triés du plus ancien au plus récent
    List<ChatbotLog> findTop50ByUserOrderByTimestampAsc(User user);

    // Récupère TOUT l'historique d'un utilisateur, trié du plus ancien au plus récent
    List<ChatbotLog> findByUserOrderByTimestampAsc(User user);

    // Supprime tout l'historique d'un utilisateur
    void deleteByUser(User user);
}