package com.example.demo.security;

import java.util.ArrayList;
import java.util.List;c

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    @Autowired
    private CustomUserDetailsService userDetailsService;

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Autowired
    private CustomOAuth2UserService oauth2UserService;

    @Autowired
    private OAuth2AuthenticationSuccessHandler oauth2SuccessHandler;

    // ── URLs du frontend : locale + ngrok (optionnelle) ────────────
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${app.ngrok.frontend.url:}")
    private String ngrokFrontendUrl;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            // Disable CSRF for REST API
            .csrf(csrf -> csrf.disable())

            // Enable CORS
            .cors(Customizer.withDefaults())

            // Stateless session (JWT)
            .sessionManagement(sess ->
                sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )

            // Authorization rules
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers("/auth/**").permitAll()
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers("/oauth2/**").permitAll()
                .requestMatchers("/unauthorized").permitAll()
                // ✅ Chatbot rules AVANT la règle générique /api/**
                .requestMatchers("/api/chatbot/health").permitAll()
                .requestMatchers("/api/chatbot/message").authenticated()
                .requestMatchers("/api/chatbot/rag/**").hasRole("ADMIN")
                // Admin
                .requestMatchers("/api/admin/**").permitAll()
                // Role-specific APIs
                .requestMatchers("/api/professional/**").hasRole("PROFESSIONNEL")
                .requestMatchers("/api/enfant/**").hasRole("ENFANT")
                // Sessions & cours
                .requestMatchers("/api/sessions/pro/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/sessions/**").permitAll()
                // Attestations
                .requestMatchers("/api/attestations/**").authenticated()
                .requestMatchers(HttpMethod.GET, "/api/cours/**").permitAll()
                // Toutes les autres routes /api/** nécessitent une auth
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll()
            )

            // OAuth2
            .oauth2Login(oauth2 -> oauth2
                .userInfoEndpoint(ui -> ui.userService(oauth2UserService))
                .successHandler(oauth2SuccessHandler)
            )

            // JWT filter
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ==============================
    // CORS CONFIGURATION
    // ==============================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        // ── Origines : localhost + ngrok ─────────────────────────
        List<String> allowedOrigins = new ArrayList<>(List.of(
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ));

        if (frontendUrl != null && !frontendUrl.isBlank()) {
            allowedOrigins.add(frontendUrl.trim());
        }
        if (ngrokFrontendUrl != null && !ngrokFrontendUrl.isBlank()) {
            allowedOrigins.add(ngrokFrontendUrl.trim());
        }

        // Pattern générique pour tous les sous-domaines ngrok (sécurité moindre,
        // à utiliser seulement en développement si les URLs changent trop souvent)
        // configuration.setAllowedOriginPatterns(List.of("https://*.ngrok-free.app"));

        configuration.setAllowedOrigins(allowedOrigins);
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // ==============================
    // AUTH PROVIDER
    // ==============================

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }
}
