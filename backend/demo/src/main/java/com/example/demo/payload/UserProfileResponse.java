package com.example.demo.payload;

import com.example.demo.entity.User;

/**
 * Profile data for GET /api/users/{id}: user fields + stats (quiz completed, score, etc.).
 */
public class UserProfileResponse {
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private String role;
    private String profil;
    private String niveau;
    private String profession;
    private Integer quizCompleted;
    private Double score;
    private Integer progression;
    private String currentLevelReached;
    private Integer nbXp;

    public static UserProfileResponse from(User user, int quizCompleted, Double averageScore) {
        UserProfileResponse r = new UserProfileResponse();
        r.setId(user.getId());
        r.setNom(user.getNom());
        r.setPrenom(user.getPrenom());
        r.setEmail(user.getEmail());
        r.setRole(user.getRole() != null ? user.getRole().name() : null);
        r.setProfil(user.getProfil() != null ? user.getProfil().name() : null);
        r.setNiveau(user.getNiveau() != null ? user.getNiveau().name() : null);
        r.setProfession(user.getProfession());
        r.setQuizCompleted(quizCompleted);
        r.setScore(averageScore);
        r.setProgression(quizCompleted); // use quiz count as progression for now
        r.setCurrentLevelReached(r.getNiveau());
        r.setNbXp(user.getNbXp());
        return r;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getProfil() { return profil; }
    public void setProfil(String profil) { this.profil = profil; }
    public String getNiveau() { return niveau; }
    public void setNiveau(String niveau) { this.niveau = niveau; }
    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }
    public Integer getQuizCompleted() { return quizCompleted; }
    public void setQuizCompleted(Integer quizCompleted) { this.quizCompleted = quizCompleted; }
    public Double getScore() { return score; }
    public void setScore(Double score) { this.score = score; }
    public Integer getProgression() { return progression; }
    public void setProgression(Integer progression) { this.progression = progression; }
    public String getCurrentLevelReached() { return currentLevelReached; }
    public void setCurrentLevelReached(String currentLevelReached) { this.currentLevelReached = currentLevelReached; }
    public Integer getNbXp() { return nbXp; }
    public void setNbXp(Integer nbXp) { this.nbXp = nbXp; }
}

