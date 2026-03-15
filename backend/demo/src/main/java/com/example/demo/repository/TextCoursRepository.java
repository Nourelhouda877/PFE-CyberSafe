package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.TextCours;

@Repository
public interface TextCoursRepository extends JpaRepository<TextCours, Long> {
    Optional<TextCours> findByCoursId(Long coursId);
}
