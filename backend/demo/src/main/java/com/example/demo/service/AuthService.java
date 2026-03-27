package com.example.demo.service;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.demo.entity.User;
import com.example.demo.payload.JwtAuthResponse;
import com.example.demo.payload.LoginRequest;
import com.example.demo.payload.RegisterRequest;
import com.example.demo.repository.UserRepository;
import com.example.demo.security.JwtUtil;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${app.mail.from-email:noreply@safecyber.com}")
    private String fromEmail;

    public JwtAuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );
        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("User not found"));
        String token = jwtUtil.generateToken(user);
        return new JwtAuthResponse(token);
    }

    public JwtAuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already in use");
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setAge(request.getAge());
        user.setNiveau(request.getNiveau());
        user.setProfession(request.getProfession());
        user.setProfil(request.getProfil());
        user.setRole(request.getRole());
        user.setDateCrea(LocalDateTime.now());
        user.setProvider("LOCAL");

        userRepository.save(user);

        // ✅ Email de bienvenue
        sendWelcomeEmail(user);

        String token = jwtUtil.generateToken(user);
        return new JwtAuthResponse(token);
    }

    // ✅ Méthode email de bienvenue
    private void sendWelcomeEmail(User user) {
        if (mailSender == null) return;
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(user.getEmail());
            message.setSubject("Bienvenue sur SafeCyber Academy ! 🎉");
            message.setText(
                "Bonjour,\n\n" +
                "Votre compte SafeCyber Academy a été créé avec succès !\n\n" +
                "Email : " + user.getEmail() + "\n" +
                "Profil : " + user.getProfil() + "\n\n" +
                "Commencez dès maintenant votre parcours en cybersécurité.\n\n" +
                "Cordialement,\n" +
                "L'équipe SafeCyber Academy"
            );
            mailSender.send(message);
            System.out.println("Email de bienvenue envoyé à " + user.getEmail());
        } catch (Exception e) {
            System.err.println("Erreur envoi email bienvenue: " + e.getMessage());
        }
    }
}