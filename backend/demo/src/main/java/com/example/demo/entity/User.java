package com.example.demo.entity;

import java.time.LocalDateTime;
import java.util.List;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer age;
    private LocalDateTime dateCrea;
    private String nom;
    // ✅ prenom supprimé — le champ nom sert de nom d'affichage unique
    private String email;
    private String password;

    @Enumerated(EnumType.STRING)
    private Role role;

    private String provider;
    private String providerId;

    @Enumerated(EnumType.STRING)
    private Niveau niveau;

    private String profession;

    @Enumerated(EnumType.STRING)
    private Profil profil;

    // ── @PrePersist : garantit dateCrea quel que soit le mode de connexion ──
    // Corrige le bug OAuth : Google/Facebook ne passaient pas par AuthService.register()
    // donc dateCrea n'était jamais définie pour ces utilisateurs.
    @PrePersist
    protected void onCreation() {
        if (this.dateCrea == null) {
            this.dateCrea = LocalDateTime.now();
        }
    }

    // ================= Relations =================

    @OneToMany(mappedBy = "user")
    private List<UserAnswer> userAnswers;

    @OneToMany(mappedBy = "user")
    private List<Score> scores;

    @OneToMany(mappedBy = "user")
    private List<ChatbotLog> chatbotLogs;

    @ManyToMany
    @JoinTable(
        name = "user_sessions",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "session_id")
    )
    private List<Session> sessions;

    // ================= Constructors =================
    public User() {}

    public User(Long id, Integer age, LocalDateTime dateCrea, String email, String password,
                Niveau niveau, String profession, Profil profil, Role role, String provider, String providerId) {
        this.id = id;
        this.age = age;
        this.dateCrea = dateCrea;
        this.email = email;
        this.password = password;
        this.niveau = niveau;
        this.profession = profession;
        this.profil = profil;
        this.role = role;
        this.provider = provider;
        this.providerId = providerId;
    }

    // ================= Getters & Setters =================
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public LocalDateTime getDateCrea() { return dateCrea; }
    public void setDateCrea(LocalDateTime dateCrea) { this.dateCrea = dateCrea; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    /**
     * Retourne le nom d'affichage.
     * prenom supprimé — on utilise nom directement, ou la partie locale de l'email en fallback.
     */
    public String getFullName() {
        if (nom != null && !nom.isBlank()) {
            return nom.trim();
        }
        if (email != null && !email.isBlank()) {
            try {
                String local = email.split("@", 2)[0];
                String display = local.replaceAll("[._]+", " ");
                if (!display.isBlank())
                    return Character.toUpperCase(display.charAt(0)) + display.substring(1);
                return email;
            } catch (Exception e) { return email; }
        }
        return "";
    }

    @JsonIgnore
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public String getProvider() { return provider; }
    public void setProvider(String provider) { this.provider = provider; }

    public String getProviderId() { return providerId; }
    public void setProviderId(String providerId) { this.providerId = providerId; }

    public Niveau getNiveau() { return niveau; }
    public void setNiveau(Niveau niveau) { this.niveau = niveau; }

    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }

    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }

    public List<UserAnswer> getUserAnswers() { return userAnswers; }
    public void setUserAnswers(List<UserAnswer> userAnswers) { this.userAnswers = userAnswers; }

    public List<Score> getScores() { return scores; }
    public void setScores(List<Score> scores) { this.scores = scores; }

    public List<ChatbotLog> getChatbotLogs() { return chatbotLogs; }
    public void setChatbotLogs(List<ChatbotLog> chatbotLogs) { this.chatbotLogs = chatbotLogs; }

    public List<Session> getSessions() { return sessions; }
    public void setSessions(List<Session> sessions) { this.sessions = sessions; }
}
