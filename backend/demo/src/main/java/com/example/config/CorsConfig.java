package com.example.config;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

/**
 * Configuration CORS globale.
 * Supporte ngrok : l'URL ngrok du frontend est lue depuis application.properties
 * (mise à jour automatiquement par start-dev.sh / start-dev.ps1).
 */
@Configuration
public class CorsConfig {

    /** URL locale du frontend (toujours autorisée) */
    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    /**
     * URL ngrok du frontend (optionnelle — vide si ngrok non utilisé).
     * Remplie automatiquement par start-dev.sh.
     */
    @Value("${app.ngrok.frontend.url:}")
    private String ngrokFrontendUrl;

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);

        // ── Origines autorisées ────────────────────────────────────
        List<String> origins = new ArrayList<>(Arrays.asList(
            "http://localhost:5173",
            "http://127.0.0.1:5173"
        ));

        // Ajouter l'URL ngrok si renseignée
        if (frontendUrl != null && !frontendUrl.isBlank()) {
            origins.add(frontendUrl.trim());
        }
        if (ngrokFrontendUrl != null && !ngrokFrontendUrl.isBlank()) {
            origins.add(ngrokFrontendUrl.trim());
        }

        config.setAllowedOrigins(origins);
        config.setAllowedHeaders(Arrays.asList("*"));
        config.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);

        return new CorsFilter(source);
    }
}
