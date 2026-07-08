package com.example.demo.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.AdminLog;

@Repository
public interface AdminLogRepository extends JpaRepository<AdminLog, Long> {

    // Tous les logs triés du plus récent au plus ancien
    List<AdminLog> findAllByOrderByCreatedAtDesc();

    // Logs paginés (pour gros volumes)
    Page<AdminLog> findAllByOrderByCreatedAtDesc(Pageable pageable);

    // Logs d'un type de ressource spécifique
    List<AdminLog> findByResourceTypeOrderByCreatedAtDesc(String resourceType);

    // Logs par action spécifique
    List<AdminLog> findByActionOrderByCreatedAtDesc(String action);

    // Derniers N logs (utilisé pour les stats du dashboard)
    @Query("SELECT l FROM AdminLog l ORDER BY l.createdAt DESC")
    List<AdminLog> findRecentLogs(Pageable pageable);

    // Compter par type de ressource
    @Query("SELECT l.resourceType, COUNT(l) FROM AdminLog l GROUP BY l.resourceType ORDER BY COUNT(l) DESC")
    List<Object[]> countByResourceType();

    // Compter par action
    @Query("SELECT l.action, COUNT(l) FROM AdminLog l GROUP BY l.action ORDER BY COUNT(l) DESC")
    List<Object[]> countByAction();

    // Logs de la dernière semaine
    @Query("SELECT l FROM AdminLog l WHERE l.createdAt >= :since ORDER BY l.createdAt DESC")
    List<AdminLog> findSince(@Param("since") java.time.LocalDateTime since);
}