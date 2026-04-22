package com.example.demo.repository;

import com.example.demo.entity.Recommandation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RecommandationRepository extends JpaRepository<Recommandation, Long> {
    List<Recommandation> findByUserId(Long userId);
    void deleteByUserId(Long userId);
}