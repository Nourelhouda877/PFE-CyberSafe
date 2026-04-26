package com.example.demo.payload;

import com.example.demo.entity.User;

/**
 * Profile data for GET /api/users/me and GET /api/users/{id}:
 * full user fields + stats (quiz completed, score, etc.).
 *
 * CORRECTION : si nom est null en BDD (ex. user créé via OAuth sans nom),
 * on utilise getFullName() en fallback, puis la partie locale de l'email.
 */
public class UserProfileResponse {
    private Long id;
    private String nom;
    private String email;
    private String profession;
    private String role;
    private String profil;
    private String niveau;
    private Integer age;
    private Integer quizCompleted;
    private Double score;
    private Integer progression;
    private String currentLevelReached;

    public static UserProfileResponse from(User user, int quizCompleted, Double averageScore) {
        UserProfileResponse r = new UserProfileResponse();
        r.setId(user.getId());

        // ── CORRECTION : fallback si nom est null ou vide en BDD ──────────
        String nomEffectif = user.getNom();
        if (nomEffectif == null || nomEffectif.isBlank()) {
            // Tentative 1 : getFullName() reconstruit depuis prenom + nom
            String full = user.getFullName();
            if (full != null && !full.isBlank()) {
                nomEffectif = full.trim();
            }
        }
        if (nomEffectif == null || nomEffectif.isBlank()) {
            // Tentative 2 : partie locale de l'email (ex. "hanin" depuis hanin@gmail.com)
            String emailLocal = user.getEmail();
            if (emailLocal != null && emailLocal.contains("@")) {
                nomEffectif = emailLocal.split("@")[0];
            }
        }
        r.setNom(nomEffectif);
        // ──────────────────────────────────────────────────────────────────

        r.setEmail(user.getEmail());
        r.setProfession(user.getProfession());
        r.setAge(user.getAge());
        r.setRole(user.getRole() != null ? user.getRole().name() : null);
        r.setProfil(user.getProfil() != null ? user.getProfil().name() : null);
        r.setNiveau(user.getNiveau() != null ? user.getNiveau().name() : null);
        r.setQuizCompleted(quizCompleted);
        r.setScore(averageScore);
        r.setProgression(quizCompleted);
        r.setCurrentLevelReached(r.getNiveau());
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getProfil() { return profil; }
    public void setProfil(String profil) { this.profil = profil; }

    public String getNiveau() { return niveau; }
    public void setNiveau(String niveau) { this.niveau = niveau; }

    public Integer getQuizCompleted() { return quizCompleted; }
    public void setQuizCompleted(Integer quizCompleted) { this.quizCompleted = quizCompleted; }

    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }

    public Integer getProgression() { return progression; }
    public void setProgression(Integer progression) { this.progression = progression; }

    public String getCurrentLevelReached() { return currentLevelReached; }
    public void setCurrentLevelReached(String currentLevelReached) { this.currentLevelReached = currentLevelReached; }
}