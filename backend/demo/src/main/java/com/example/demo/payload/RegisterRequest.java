package com.example.demo.payload;

import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;

public class RegisterRequest {
    private String email;
    private String password;
    private String prenom;
    private String nom;
    private Integer age;
    private Niveau niveau;
    private String profession;
    private Profil profil;
    private Role role;

    // ── reCAPTCHA v2 ──────────────────────────────────────────────────────────
    private String recaptchaToken;
    // ─────────────────────────────────────────────────────────────────────────

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }
    public Niveau getNiveau() { return niveau; }
    public void setNiveau(Niveau niveau) { this.niveau = niveau; }
    public String getProfession() { return profession; }
    public void setProfession(String profession) { this.profession = profession; }
    public Profil getProfil() { return profil; }
    public void setProfil(Profil profil) { this.profil = profil; }
    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    // ── reCAPTCHA ─────────────────────────────────────────────────────────────
    public String getRecaptchaToken() { return recaptchaToken; }
    public void setRecaptchaToken(String recaptchaToken) { this.recaptchaToken = recaptchaToken; }
    // ─────────────────────────────────────────────────────────────────────────
}
