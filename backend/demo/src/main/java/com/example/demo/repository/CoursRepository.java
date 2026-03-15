package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.Cours;

@Repository
public interface CoursRepository extends JpaRepository<Cours, Long> {

    List<Cours> findBySessionId(Long sessionId);
    List<Cours> findBySessionIdOrderByOrdre(Long sessionId);
    
}
