package com.example.demo.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.example.demo.entity.admin;

@Repository
public interface AdminRepository extends JpaRepository<admin, Long> {
}
