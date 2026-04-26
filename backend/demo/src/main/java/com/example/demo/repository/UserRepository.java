package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Boolean existsByEmail(String email);
    Optional<User> findByProviderAndProviderId(String provider, String providerId);
    List<User> findByProfilAndNiveau(String profil, String niveau);

    // Stats for admin dashboard
    long countByRole(Role role);
    long countByProfil(Profil profil);
    long countByNiveau(Niveau niveau);

    @Query("SELECT COUNT(u) FROM User u WHERE u.dateCrea >= CURRENT_DATE")
    long countNewUsersToday();

    @Query("SELECT u.niveau, COUNT(u) FROM User u WHERE u.profil = :profil GROUP BY u.niveau")
    List<Object[]> countByNiveauForProfil(Profil profil);
}