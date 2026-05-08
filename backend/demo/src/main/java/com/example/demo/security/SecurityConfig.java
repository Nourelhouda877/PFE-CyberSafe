package com.example.demo.security;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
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
                .requestMatchers(HttpMethod.GET, "/api/cours/**").permitAll()
                // Toutes les autres routes /api/** nécessitent une auth
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll()
            )

            // 🔥 IMPORTANT: disable default login page
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())

            // OAuth2 login (optional)
            .oauth2Login(oauth2 -> oauth2
                .userInfoEndpoint(userInfo -> 
                    userInfo.userService(oauth2UserService)
                )
                .authorizationEndpoint(auth ->
                    // ✅ CORRECTION : Utiliser le HttpSessionOAuth2AuthorizationRequestRepository
                    // pour persister les paramètres OAuth en session (côté serveur),
                    // ce qui est plus fiable que les cookies SameSite=Lax sur redirect cross-origin.
                    auth.authorizationRequestRepository(
                        new org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository()
                    )
                )
                .successHandler(oauth2SuccessHandler)
            )

            // Authentication provider
            .authenticationProvider(authenticationProvider());

        // Add JWT filter before Spring authentication filter
        http.addFilterBefore(jwtAuthenticationFilter, 
                UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // ==============================
    // CORS CONFIGURATION
    // ==============================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration = new CorsConfiguration();

        configuration.setAllowedOriginPatterns(
            List.of("http://localhost:5173", "http://127.0.0.1:5173")
        );

        configuration.setAllowedMethods(
            List.of("GET","POST","PUT","DELETE","OPTIONS")
        );

        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration("/**", configuration);

        return source;
    }

    // ==============================
    // AUTH PROVIDER
    // ==============================

    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider();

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