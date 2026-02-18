package com.example.demo.payload;

import com.example.demo.Enums.Niveau;
import com.example.demo.Enums.Profil;
import com.example.demo.Enums.Role;

public class RegisterRequest {
    private String email;
    private String password;
    private Integer age;
    private Niveau niveau;
    private String profession;
    private Profil profil;
    private Role role;

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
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
}
