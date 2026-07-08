package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Notification;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // ── Notifications normales (excluant PROG_STATE) ──────────────
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId " +
           "AND n.type <> 'PROG_STATE' ORDER BY n.createdAt DESC")
    List<Notification> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);

    // ── Compte non-lus (excluant PROG_STATE) ─────────────────────
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId " +
           "AND n.isRead = :isRead AND n.type <> 'PROG_STATE'")
    long countByUserIdAndIsRead(@Param("userId") Long userId,
                                @Param("isRead") Boolean isRead);

    // ── Marquer tout comme lu (excluant PROG_STATE) ───────────────
    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true " +
           "WHERE n.user.id = :userId AND n.type <> 'PROG_STATE'")
    void markAllAsReadByUserId(@Param("userId") Long userId);

    // ── Liste ordonnée pour nettoyage ─────────────────────────────
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId " +
           "AND n.type <> 'PROG_STATE' ORDER BY n.createdAt DESC")
    List<Notification> findByUserIdOrdered(@Param("userId") Long userId);

    // ── Déduplication: notif récente avec même message? ───────────
    @Query("SELECT COUNT(n) FROM Notification n WHERE n.user.id = :userId " +
           "AND n.message = :message AND n.type <> 'PROG_STATE' " +
           "AND n.createdAt >= :since")
    long countRecentByUserIdAndMessage(@Param("userId") Long userId,
                                       @Param("message") String message,
                                       @Param("since") java.time.LocalDateTime since);

    // ── PROGRESSION STATE: stocke bonus/finalQuiz par niveau ──────
    // icon = "DEBUTANT" | "INTERMEDIAIRE" | "EXPERT"
    // message = JSON blob de l'état
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId " +
           "AND n.type = 'PROG_STATE' AND n.icon = :niveau")
    Optional<Notification> findProgressionState(@Param("userId") Long userId,
                                                @Param("niveau") String niveau);

    // ── Toutes les notifs normales pour nettoyage ─────────────────
    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId " +
           "AND n.type <> 'PROG_STATE' ORDER BY n.createdAt DESC")
    List<Notification> findAllNormalByUserId(@Param("userId") Long userId);

    // ── Supprimer toutes les notifications normales d'un user ─────
    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE n.user.id = :userId AND n.type <> 'PROG_STATE'")
    void deleteAllNormalByUserId(@Param("userId") Long userId);
}