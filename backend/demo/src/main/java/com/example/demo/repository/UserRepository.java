package com.example.demo.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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

    @Query("SELECT u FROM User u WHERE u.profil = :profil AND u.actif = true AND u.role <> com.example.demo.enums.Role.ADMIN")
    List<User> findActiveByProfil(@Param("profil") Profil profil);

    // Stats for admin dashboard
    long countByRole(Role role);
    long countByProfil(Profil profil);
    long countByNiveau(Niveau niveau);

    @Query("SELECT COUNT(u) FROM User u WHERE u.dateCrea >= CURRENT_DATE")
    long countNewUsersToday();

    @Query("SELECT u.niveau, COUNT(u) FROM User u WHERE u.profil = :profil GROUP BY u.niveau")
    List<Object[]> countByNiveauForProfil(Profil profil);

    // Inscriptions par mois (depuis X mois)
    @Query("SELECT YEAR(u.dateCrea), MONTH(u.dateCrea), COUNT(u) " +
           "FROM User u WHERE u.dateCrea >= :since " +
           "GROUP BY YEAR(u.dateCrea), MONTH(u.dateCrea) " +
           "ORDER BY YEAR(u.dateCrea), MONTH(u.dateCrea)")
    List<Object[]> countInscriptionsByMonth(@Param("since") java.time.LocalDateTime since);

    // Répartition par profil
    @Query("SELECT u.profil, COUNT(u) FROM User u WHERE u.profil IS NOT NULL GROUP BY u.profil")
    List<Object[]> countByProfilGrouped();

    // Répartition par niveau
    @Query("SELECT u.niveau, COUNT(u) FROM User u WHERE u.niveau IS NOT NULL GROUP BY u.niveau")
    List<Object[]> countByNiveauGrouped();

    // Répartition profil x niveau (matrice progression)
    @Query("SELECT u.profil, u.niveau, COUNT(u) FROM User u " +
           "WHERE u.niveau IS NOT NULL AND u.profil IS NOT NULL " +
           "GROUP BY u.profil, u.niveau ORDER BY u.profil, u.niveau")
    List<Object[]> countByProfilAndNiveau();
    @Query("SELECT AVG(u.age) FROM User u WHERE u.profil = com.example.demo.enums.Profil.ENFANT")
    Double findAvgAgeEnfants();

    @Query("SELECT u FROM User u WHERE u.profession IS NOT NULL GROUP BY u.profession ORDER BY COUNT(u) DESC")
    Collection<User> findTopProfessions();
}