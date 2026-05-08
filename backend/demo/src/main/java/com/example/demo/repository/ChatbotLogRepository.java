package com.example.demo.repository;

import com.example.demo.entity.ChatbotLog;
import com.example.demo.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatbotLogRepository extends JpaRepository<ChatbotLog, Long> {

    // Récupère les N derniers messages d'un utilisateur, triés du plus ancien au plus récent
    List<ChatbotLog> findTop50ByUserOrderByTimestampAsc(User user);
}