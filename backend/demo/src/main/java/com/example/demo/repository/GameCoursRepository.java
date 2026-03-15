package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.GameCours;

@Repository
public interface GameCoursRepository extends JpaRepository<GameCours, Long> {
    Optional<GameCours> findByCoursId(Long coursId);
}
