package com.example.demo.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Attestation;

@Repository
public interface AttestationRepository extends JpaRepository<Attestation, Long> {

    Optional<Attestation> findByUserId(Long userId);

    boolean existsByUserId(Long userId);
}

