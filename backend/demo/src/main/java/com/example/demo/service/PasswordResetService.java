package com.example.demo.service;

import com.example.demo.entity.PasswordResetToken;
import com.example.demo.entity.User;
import com.example.demo.payload.ResetPasswordRequest;
import com.example.demo.payload.VerifyResetCodeRequest;
import com.example.demo.repository.PasswordResetTokenRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;

@Service
public class PasswordResetService {

    @Autowired
    private PasswordResetTokenRepository tokenRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${app.mail.from-email:noreply@safecyber.com}")
    private String fromEmail;

    @Value("${app.mail.from:SafeCyber Academy}")
    private String fromName;

    /**
     * Génère un code de vérification à 6 chiffres et l'envoie par email
     */
    public String createToken(String email) {
        Optional<User> ou = userRepository.findByEmail(email);
        if (ou.isEmpty()) throw new RuntimeException("User not found");
        User user = ou.get();

        // Générer un code aléatoire à 6 chiffres
        String code = generateRandomCode();
        String token = UUID.randomUUID().toString();
        
        PasswordResetToken prt = new PasswordResetToken(token, code, LocalDateTime.now().plusHours(1), user);
        tokenRepository.save(prt);

        // Envoyer l'email avec le code
        if (mailSender != null) {
            try {
                sendResetCodeEmail(user.getEmail(), code, user.getFullName() != null ? user.getFullName() : "Utilisateur");
            } catch (Exception e) {
                System.err.println("Erreur lors de l'envoi de l'email: " + e.getMessage());
                e.printStackTrace();
                // Ne pas faire échouer la requête si l'email ne peut pas être envoyé
            }
        } else {
            System.out.println("JavaMailSender not configured. Reset code for " + email + ": " + code);
        }

        return token;
    }

    /**
     * Vérifie le code et réinitialise le mot de passe
     */
    public void verifyResetCode(VerifyResetCodeRequest request) {
        Optional<User> ou = userRepository.findByEmail(request.getEmail());
        if (ou.isEmpty()) throw new RuntimeException("Utilisateur non trouvé");
        User user = ou.get();

        // Chercher un token valide pour cet utilisateur
        PasswordResetToken prt = tokenRepository.findAll().stream()
                .filter(t -> t.getUser().getId().equals(user.getId())
                        && t.getCode() != null
                        && t.getCode().equals(request.getCode())
                        && t.getExpiryDate().isAfter(LocalDateTime.now()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Code de vérification invalide ou expiré"));

        // Réinitialiser le mot de passe
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        tokenRepository.delete(prt);
    }

    /**
     * Réinitialice le mot de passe avec un token (legacy)
     */
    public void resetPassword(String token, ResetPasswordRequest request) {
        PasswordResetToken prt = tokenRepository.findByToken(token)
                .orElseThrow(() -> new RuntimeException("Token invalide"));
        if (prt.getExpiryDate().isBefore(LocalDateTime.now()))
            throw new RuntimeException("Token expiré");
        User user = prt.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        tokenRepository.delete(prt);
    }

    /**
     * Génère un code aléatoire à 6 chiffres
     */
    private String generateRandomCode() {
        Random random = new Random();
        int code = 100000 + random.nextInt(900000);
        return String.valueOf(code);
    }

    /**
     * Envoie l'email avec le code de vérification
     */
    private void sendResetCodeEmail(String recipientEmail, String code, String userName) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(recipientEmail);
        message.setSubject("SafeCyber Academy - Code de réinitialisation du mot de passe");

        String emailContent = String.format(
                "Bonjour %s,\n\n" +
                "Vous avez demandé une réinitialisation de mot de passe.\n\n" +
                "Votre code de vérification est : %s\n\n" +
                "Ce code expire dans 1 heure.\n\n" +
                "Si vous n'avez pas demandé cette action, ignorez cet email.\n\n" +
                "Cordialement,\n" +
                "L'équipe SafeCyber Academy",
                userName, code
        );
        message.setText(emailContent);

        mailSender.send(message);
        System.out.println("Email de réinitialisation envoyé à " + recipientEmail + " avec le code: " + code);
    }
}

