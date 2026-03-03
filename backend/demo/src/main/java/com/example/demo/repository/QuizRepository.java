package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Quiz;

@Repository
public interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findByCoursId(Long coursId);

    // helper used by professional/enfant pages to load quizzes matching a session's profil & niveau
    // Spring Data JPA will translate the property path automatically
    List<Quiz> findBySessionProfilAndSessionNiveau(com.example.demo.enums.Profil profil,
                                                   com.example.demo.enums.Niveau niveau);
}
