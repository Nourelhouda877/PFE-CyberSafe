package com.example.demo.security;

import java.security.Key;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.example.demo.entity.User;

import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

@Component
public class JwtUtil {

    @Value("${app.jwtSecret:JwtSecretKeyForDemoDontUseInProd}")
    private String jwtSecret;

    @Value("${app.jwtExpirationMs:86400000}")
    private int jwtExpirationMs;

    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }

    // Generate token with additional claims from User
    public String generateToken(User user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + jwtExpirationMs);

        JwtBuilder b = Jwts.builder()
                .setSubject(user.getEmail())
                .setIssuedAt(now)
                .setExpiration(expiry)
                .claim("email", user.getEmail());

        // include the user id as a claim so frontends can route by id
        if (user.getId() != null) {
            b.claim("id", user.getId());
        }

        if (user.getRole() != null) b.claim("role", user.getRole().name());
        if (user.getProfil() != null) b.claim("profil", user.getProfil().name());
        if (user.getNiveau() != null) b.claim("niveau", user.getNiveau().name());
        if (user.getPrenom() != null) b.claim("prenom", user.getPrenom());
        if (user.getNom() != null) b.claim("nom", user.getNom());
        if (user.getAge() != null) b.claim("age", user.getAge());

        return b.signWith(getSigningKey(), SignatureAlgorithm.HS256).compact();
    }

    // Backwards compatible method (email only)
    public String generateToken(String subject) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + jwtExpirationMs);

        return Jwts.builder()
                .setSubject(subject)
                .setIssuedAt(now)
                .setExpiration(expiry)
                .signWith(getSigningKey(), SignatureAlgorithm.HS256)
                .compact();
    }

    public String getSubjectFromToken(String token) {
        return Jwts.parserBuilder().setSigningKey(getSigningKey()).build()
                .parseClaimsJws(token).getBody().getSubject();
    }

    public boolean validateToken(String token) {
        try {
            Jwts.parserBuilder().setSigningKey(getSigningKey()).build().parseClaimsJws(token);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            return false;
        }
    }
}



