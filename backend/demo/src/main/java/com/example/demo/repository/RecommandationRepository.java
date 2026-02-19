package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.Recommandation;

@Repository
public interface RecommandationRepository extends JpaRepository<Recommandation, Long> {
}
