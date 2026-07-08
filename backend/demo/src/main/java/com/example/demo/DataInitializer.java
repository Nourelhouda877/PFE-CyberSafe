package com.example.demo;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.example.demo.entity.User;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.example.demo.repository.UserRepository;

@Configuration
@Profile("dev") // ✅ Actif seulement en développement, jamais en production
public class DataInitializer {

    @Value("${admin.default.email:admin@gmail.com}")
    private String adminEmail;

    @Value("${admin.default.password:admin123}")
    private String adminPassword;

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            if (userRepository.findByEmail(adminEmail).isEmpty()) {

                User admin = new User();
                admin.setNom("Admin");
                admin.setPrenom("System");
                admin.setEmail(adminEmail);
                admin.setPassword(passwordEncoder.encode(adminPassword)); // ✅ BCrypt
                admin.setRole(Role.ADMIN);
                admin.setProfil(Profil.PROFESSIONNEL);
                admin.setActif(true);
                admin.setDateCrea(LocalDateTime.now());
                admin.setProvider("LOCAL");

                userRepository.save(admin);
                System.out.println("✅ Admin créé : " + adminEmail);
            } else {
                System.out.println("ℹ️ Admin déjà existant : " + adminEmail);
            }
        };
    }
}
