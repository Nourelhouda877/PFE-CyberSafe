package com.example.demo.chatbot.repository;

import com.example.demo.chatbot.entity.RagEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RagEntryRepository extends JpaRepository<RagEntry, Long> {

    /** Récupère toutes les entrées ayant un embedding calculé */
    @Query("SELECT r FROM RagEntry r WHERE r.questionEmbeddingCsv IS NOT NULL")
    List<RagEntry> findAllWithEmbeddings();

    /** Récupère toutes les entrées d'une catégorie */
    List<RagEntry> findByCategory(String category);

    /** Vérifie l'existence d'une question exacte (pour éviter les doublons) */
    boolean existsByQuestion(String question);
}
