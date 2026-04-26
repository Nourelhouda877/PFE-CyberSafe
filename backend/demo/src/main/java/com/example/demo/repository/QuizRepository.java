package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Quiz;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {

    // جلب كل الـ Quiz حسب Cours
    List<Quiz> findByCoursId(Long coursId);

    // جلب كل الـ Quiz حسب Session
    List<Quiz> findBySessionId(Long sessionId);
     List<Quiz> findBySessionProfilAndSessionNiveau(Profil profil, Niveau niveau);

    // جلب quiz حسب profil و niveau
    // @Query("SELECT q FROM Quiz q WHERE q.session.profil = :profil AND q.session.niveau = :niveau")
    // List<Quiz> findBySessionProfilAndSessionNiveau(@Param("profil") Profil profil, @Param("niveau") Niveau niveau);

}