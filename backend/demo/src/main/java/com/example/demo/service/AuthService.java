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
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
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

    // ─── LOGIN ────────────────────────────────────────────────────────────────
    public JwtAuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        // ── Vérification blocage ──────────────────────────────────────────────
        if (Boolean.FALSE.equals(user.getActif())) {
            // Si blocage temporaire et délai expiré → débloquer automatiquement
            if (user.getBlockedUntil() != null && LocalDateTime.now().isAfter(user.getBlockedUntil())) {
                user.setActif(true);
                user.setBlockedUntil(null);
                userRepository.save(user);
            } else {
                String msg = user.getBlockedUntil() != null
                    ? "Votre compte est suspendu jusqu'au " + user.getBlockedUntil().toLocalDate()
                    : "Votre compte est suspendu. Contactez l'administrateur.";
                throw new RuntimeException(msg);
            }
        }

        String token = jwtUtil.generateToken(user);

        String currentLevel = user.getNiveau() != null ? user.getNiveau().name() : null;
        String profil       = user.getProfil() != null ? user.getProfil().name() : null;
        String role         = user.getRole()   != null ? user.getRole().name()   : null;

        return new JwtAuthResponse(token, currentLevel, profil, role);
    }

    // ─── REGISTER ─────────────────────────────────────────────────────────────
    public JwtAuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Cet email est déjà utilisé");
        }

        // Resolve profil — default to ENFANT if missing
        Profil profil = request.getProfil() != null ? request.getProfil() : Profil.ENFANT;

        // Resolve role — derived from profil if not explicitly set
        Role role;
        if (request.getRole() != null) {
            role = request.getRole();
        } else {
            role = (profil == Profil.PROFESSIONNEL) ? Role.PROFESSIONNEL : Role.ENFANT;
        }

        User user = new User();
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPrenom(request.getPrenom() != null ? request.getPrenom() : "");
        user.setNom(request.getNom() != null ? request.getNom() : "");
        user.setAge(request.getAge());
        // niveau NOT set here: quiz determines it
        user.setProfession(request.getProfession());
        user.setProfil(request.getProfil());
        user.setRole(request.getRole());
        user.setDateCrea(LocalDateTime.now());
        user.setProvider("LOCAL");

        // ── NEVER assign niveau at registration: quiz determines it ──────────
        // user.setNiveau(...) intentionally omitted

        // ── ENFANT: save age only ────────────────────────────────────────────
        if (profil == Profil.ENFANT) {
            user.setAge(request.getAge());
            user.setProfession(null); // ensure no profession leak
        }

        // ── PROFESSIONNEL: save profession only ──────────────────────────────
        if (profil == Profil.PROFESSIONNEL) {
            user.setProfession(request.getProfession());
            user.setAge(null); // ensure no age leak
        }

        userRepository.save(user);
        sendWelcomeEmail(user);

        String token = jwtUtil.generateToken(user);
        return new JwtAuthResponse(
            token,
            null,                    // niveau null → frontend will redirect to quiz
            user.getProfil().name(),
            user.getRole().name()
        );
    }

    // ─── EMAIL DE BIENVENUE ───────────────────────────────────────────────────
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
                "Cordialement,\nL'équipe SafeCyber Academy"
            );
            mailSender.send(message);
            System.out.println("✅ Email de bienvenue envoyé à " + user.getEmail());
        } catch (Exception e) {
            System.err.println("⚠️ Erreur envoi email bienvenue: " + e.getMessage());
        }
    }
}
