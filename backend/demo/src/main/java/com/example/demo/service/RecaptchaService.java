package com.example.demo.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.annotation.JsonProperty;

@Service
public class RecaptchaService {

    @Value("${recaptcha.secret}")
    private String secretKey;

    private static final String VERIFY_URL =
        "https://www.google.com/recaptcha/api/siteverify";

    // ─── Vérifie le token reCAPTCHA reçu du frontend ─────────────────────────
    public boolean verify(String token) {
        if (token == null || token.isBlank()) return false;

        try {
            RestTemplate restTemplate = new RestTemplate();

            // Construire le corps de la requête (form-urlencoded)
            MultiValueMap<String, String> params = new LinkedMultiValueMap<>();
            params.add("secret",   secretKey);
            params.add("response", token);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

            HttpEntity<MultiValueMap<String, String>> request =
                new HttpEntity<>(params, headers);

            // Appel à l'API Google
            ResponseEntity<RecaptchaResponse> response = restTemplate.postForEntity(
                VERIFY_URL, request, RecaptchaResponse.class
            );

            RecaptchaResponse body = response.getBody();
            return body != null && body.isSuccess();

        } catch (Exception e) {
            // En cas d'erreur réseau → refuser par sécurité
            return false;
        }
    }

    // ─── DTO interne pour parser la réponse Google ────────────────────────────
    public static class RecaptchaResponse {

        @JsonProperty("success")
        private boolean success;

        @JsonProperty("challenge_ts")
        private String challengeTs;

        @JsonProperty("hostname")
        private String hostname;

        @JsonProperty("error-codes")
        private String[] errorCodes;

        public boolean isSuccess()           { return success; }
        public void setSuccess(boolean s)    { this.success = s; }
        public String getChallengeTs()       { return challengeTs; }
        public void setChallengeTs(String t) { this.challengeTs = t; }
        public String getHostname()          { return hostname; }
        public void setHostname(String h)    { this.hostname = h; }
        public String[] getErrorCodes()      { return errorCodes; }
        public void setErrorCodes(String[] e){ this.errorCodes = e; }
    }
}
