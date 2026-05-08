package com.example.demo.security;

import java.io.IOException;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import com.example.demo.entity.User;
import com.example.demo.enums.Profil;
import com.example.demo.enums.Role;
import com.example.demo.repository.UserRepository;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();
        Map<String, Object> attrs = oauthUser.getAttributes();

        String email      = (String) attrs.get("email");
        String providerId = attrs.get("sub") != null
                ? attrs.get("sub").toString()
                : attrs.get("id") != null ? attrs.get("id").toString() : null;

        // Extract name from OAuth attributes
        String nomOAuth = null;
        String nameAttr      = (String) attrs.get("name");
        String givenNameAttr = (String) attrs.get("given_name");
        if (nameAttr != null && !nameAttr.isBlank()) {
            nomOAuth = nameAttr.trim();
        } else if (givenNameAttr != null && !givenNameAttr.isBlank()) {
            nomOAuth = givenNameAttr.trim();
        } else if (email != null && email.contains("@")) {
            nomOAuth = email.split("@")[0];
        }

        // Determine provider (GOOGLE, FACEBOOK…)
        String registrationId = null;
        if (authentication instanceof OAuth2AuthenticationToken) {
            registrationId = ((OAuth2AuthenticationToken) authentication)
                    .getAuthorizedClientRegistrationId();
        }
        String provider = registrationId != null ? registrationId.toUpperCase() : null;

        // Read cookies set by frontend before OAuth redirect
        String oauthMode       = getCookieValue(request, "oauth_mode");       // "login" or "register"
        String oauthRole       = getCookieValue(request, "oauth_role");       // "ENFANT" or "PROFESSIONNEL"
        String oauthAge        = getCookieValue(request, "oauth_age");        // age (ENFANT only)
        String oauthProfession = getCookieValue(request, "oauth_profession"); // profession (PROFESSIONNEL only)

        // Clear all cookies from response
        clearCookie(response, "oauth_mode");
        clearCookie(response, "oauth_role");
        clearCookie(response, "oauth_age");
        clearCookie(response, "oauth_profession");

        // Look up existing user
        User user = null;
        if (provider != null && providerId != null) {
            user = userRepository.findByProviderAndProviderId(provider, providerId).orElse(null);
        }
        if (user == null && email != null) {
            user = userRepository.findByEmail(email).orElse(null);
        }

        // ── LOGIN mode (or no mode set): user must already exist ──────────
        if (!"register".equalsIgnoreCase(oauthMode)) {
            if (user == null) {
                response.sendRedirect(frontendUrl + "/login?error=not_registered");
                return;
            }
            // Existing user: update name if missing
            if ((user.getNom() == null || user.getNom().isBlank()) && nomOAuth != null) {
                user.setNom(nomOAuth);
                userRepository.save(user);
            }
            String token = jwtUtil.generateToken(user);
            // Redirect to homepage; frontend OAuthTokenHandler will route to quiz or dashboard
            response.sendRedirect(frontendUrl + "/?accessToken=" + token);
            return;
        }

        // ── REGISTER mode: create account if not existing ─────────────────
        if (user != null) {
            // ✅ CORRECTION : La route frontend est /signup, pas /register
            response.sendRedirect(frontendUrl + "/signup?error=already_exists");
            return;
        }

        // Validate role/profil
        Role role;
        Profil profil;
        try {
            role = (oauthRole != null && !oauthRole.isBlank())
                    ? Role.valueOf(oauthRole.toUpperCase())
                    : null;
        } catch (IllegalArgumentException e) {
            role = null;
        }

        if (role == null || (role != Role.ENFANT && role != Role.PROFESSIONNEL)) {
            response.sendRedirect(frontendUrl + "/register?error=role_required");
            return;
        }

        // Map role to profil enum
        profil = (role == Role.PROFESSIONNEL) ? Profil.PROFESSIONNEL : Profil.ENFANT;

        // Create new user with the chosen role + profil + extra fields
        user = new User();
        user.setEmail(email);
        user.setProvider(provider);
        user.setProviderId(providerId);
        user.setRole(role);
        user.setProfil(profil);
        // NOTE: niveau is intentionally NOT set here — quiz will determine it

        if (nomOAuth != null) {
            user.setNom(nomOAuth);
        }

        // ── ENFANT: save age only ──────────────────────────────────────────
        if (role == Role.ENFANT && oauthAge != null && !oauthAge.isBlank()) {
            try {
                user.setAge(Integer.parseInt(oauthAge.trim()));
            } catch (NumberFormatException ignored) { }
        }

        // ── PROFESSIONNEL: save profession only ───────────────────────────
        if (role == Role.PROFESSIONNEL && oauthProfession != null && !oauthProfession.isBlank()) {
            user.setProfession(oauthProfession.trim());
        }

        userRepository.save(user);

        String token = jwtUtil.generateToken(user);
        // Redirect to homepage; OAuthTokenHandler in frontend will detect null niveau
        // and redirect to the appropriate quiz (EnfantQuiz or ProfessionalQuiz)
        response.sendRedirect(frontendUrl + "/?accessToken=" + token);
    }

    // ── Helpers ───────────────────────────────────────────────────────────

    private String getCookieValue(HttpServletRequest request, String name) {
        if (request.getCookies() == null) return null;
        for (Cookie c : request.getCookies()) {
            if (name.equals(c.getName())) return c.getValue();
        }
        return null;
    }

    private void clearCookie(HttpServletResponse response, String name) {
        Cookie c = new Cookie(name, "");
        c.setMaxAge(0);
        c.setPath("/");
        response.addCookie(c);
    }
}
