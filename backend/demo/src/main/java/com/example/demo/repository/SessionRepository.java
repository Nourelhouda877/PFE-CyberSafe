package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;

@Repository
public interface SessionRepository extends JpaRepository<Session, Long> {

    // Find sessions by user type and level, ordered by 'ordre'
    List<Session> findByTypeUserAndNiveauOrderByOrdre(Profil typeUser, Niveau niveau);

}

