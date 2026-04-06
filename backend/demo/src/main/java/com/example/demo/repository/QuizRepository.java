package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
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

    // جلب quiz حسب profil و niveau
    List<Quiz> findBySessionProfilAndSessionNiveau(
            Profil profil,
            Niveau niveau
    );

}