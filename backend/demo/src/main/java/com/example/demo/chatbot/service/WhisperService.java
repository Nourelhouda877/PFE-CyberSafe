package com.example.demo.chatbot.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class WhisperService {

    private static final Logger log = LoggerFactory.getLogger(WhisperService.class);
    private static final String GROQ_WHISPER_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper  = new ObjectMapper();

    public String transcribe(MultipartFile audioFile) throws Exception {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            throw new IllegalStateException("groq.api.key non configuré");
        }

        // Préparer le multipart
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.MULTIPART_FORM_DATA);
        headers.setBearerAuth(groqApiKey);

        ByteArrayResource fileResource = new ByteArrayResource(audioFile.getBytes()) {
            @Override
            public String getFilename() {
                // Groq Whisper accepte webm, mp4, mp3, wav, ogg...
                return "audio.webm";
            }
        };

        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file",  fileResource);
        body.add("model", "whisper-large-v3-turbo"); // modèle Whisper rapide sur Groq
        // "language" non spécifié → Whisper détecte automatiquement la langue (fr, en, ar, etc.)
        body.add("response_format", "json");

        HttpEntity<MultiValueMap<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<String> response = restTemplate.postForEntity(
                GROQ_WHISPER_URL, request, String.class
            );
            JsonNode root = objectMapper.readTree(response.getBody());
            String text = root.path("text").asText("").trim();
            log.info("[Whisper] Transcription : {}", text);
            return text;
        } catch (Exception e) {
            log.error("[Whisper] Erreur API Groq : {}", e.getMessage());
            throw new RuntimeException("Erreur transcription Whisper : " + e.getMessage());
        }
    }
}
