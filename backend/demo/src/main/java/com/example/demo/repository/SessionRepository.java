package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.repository.query.Param;

import org.springframework.stereotype.Repository;

import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {

    // Find sessions by user type and level, ordered by 'ordre'
    List<Session> findByProfilAndNiveauOrderByOrdre(Profil profil, Niveau niveau);


    // Find sessions by niveau and profil
    // @Query("SELECT s FROM Session s WHERE s.niveau = :niveau AND s.profil = :profil")
    // List<Session> findByNiveauAndProfil(@Param("niveau") Niveau niveau, @Param("profil") Profil profil);
     List<Session> findByNiveauAndProfil(Niveau niveau, Profil profil);
     // Sessions les plus populaires (par nombre d utilisateurs inscrits)
    @Query("SELECT s.id, s.title, s.niveau, s.profil, COUNT(u) " +
           "FROM Session s LEFT JOIN s.users u " +
           "GROUP BY s.id, s.title, s.niveau, s.profil " +
           "ORDER BY COUNT(u) DESC")
    List<Object[]> findMostPopularSessions();

    // Taux de complétion: sessions avec scores soumis vs inscrits
    @Query("SELECT s.id, s.title, s.niveau, s.profil, COUNT(DISTINCT u), COUNT(DISTINCT sc.user) " +
           "FROM Session s " +
           "LEFT JOIN s.users u " +
           "LEFT JOIN s.quizs q " +
           "LEFT JOIN q.scores sc " +
           "GROUP BY s.id, s.title, s.niveau, s.profil")
    List<Object[]> findSessionCompletionStats();
}

