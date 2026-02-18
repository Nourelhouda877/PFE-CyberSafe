package com.example.demo.service;

import com.example.demo.entity.PasswordResetToken;
import com.example.demo.entity.User;
import com.example.demo.payload.ResetPasswordRequest;
import com.example.demo.repository.PasswordResetTokenRepository;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;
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

    public String createToken(String email) {
        Optional<User> ou = userRepository.findByEmail(email);
        if (ou.isEmpty()) throw new RuntimeException("User not found");
        User user = ou.get();
        String token = UUID.randomUUID().toString();
        PasswordResetToken prt = new PasswordResetToken(token, LocalDateTime.now().plusHours(2), user);
        tokenRepository.save(prt);

        // Send email if mailSender configured, otherwise just return token
        if (mailSender != null) {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(user.getEmail());
            message.setSubject("Password reset");
            message.setText("Use this token to reset password: " + token);
            mailSender.send(message);
        }

        return token;
    }

    public void resetPassword(String token, ResetPasswordRequest request) {
        PasswordResetToken prt = tokenRepository.findByToken(token).orElseThrow(() -> new RuntimeException("Invalid token"));
        if (prt.getExpiryDate().isBefore(LocalDateTime.now())) throw new RuntimeException("Token expired");
        User user = prt.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        tokenRepository.delete(prt);
    }
}
