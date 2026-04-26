package com.example.demo.controller;

import com.example.demo.entity.Admin;
import com.example.demo.payload.ApiResponse;
import com.example.demo.repository.AdminRepository;
import com.example.demo.security.JwtUtil;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.security.Key;
import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/auth/admin")
public class AdminAuthController {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.jwtSecret:JwtSecretKeyForDemoDontUseInProd}")
    private String jwtSecret;

    @Value("${app.jwtExpirationMs:86400000}")
    private int jwtExpirationMs;

    public AdminAuthController(AdminRepository adminRepository,
                               PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // POST /auth/admin/login
    @PostMapping("/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String password = body.get("password");

        Admin admin = adminRepository.findByEmail(email)
                .orElse(null);

        if (admin == null || !passwordEncoder.matches(password, admin.getPassword())) {
            return ResponseEntity.status(401)
                    .body(new ApiResponse(false, "Email ou mot de passe incorrect"));
        }

        Key key = Keys.hmacShaKeyFor(jwtSecret.getBytes());
        String token = Jwts.builder()
                .setSubject(admin.getEmail())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + jwtExpirationMs))
                .claim("role", "ADMIN")
                .claim("id", admin.getId())
                .claim("email", admin.getEmail())
                .signWith(key)
                .compact();

        return ResponseEntity.ok(Map.of(
                "token", token,
                "role", "ADMIN",
                "email", admin.getEmail(),
                "id", admin.getId()
        ));
    }

    // POST /auth/admin/create  (première fois seulement — créer le compte admin)
    @PostMapping("/create")
    public ResponseEntity<?> createAdmin(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String password = body.get("password");
        String secret   = body.get("secret"); // clé secrète de création

        if (!"cyberkids_admin_2024".equals(secret)) {
            return ResponseEntity.status(403)
                    .body(new ApiResponse(false, "Clé secrète invalide"));
        }

        if (adminRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse(false, "Admin déjà existant"));
        }

        Admin admin = new Admin();
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        adminRepository.save(admin);

        return ResponseEntity.ok(new ApiResponse(true, "Admin créé avec succès"));
    }
}