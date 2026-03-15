package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.VideoCours;

@Repository
public interface VideoCoursRepository extends JpaRepository<VideoCours, Long> {
    Optional<VideoCours> findByCoursId(Long coursId);
}
