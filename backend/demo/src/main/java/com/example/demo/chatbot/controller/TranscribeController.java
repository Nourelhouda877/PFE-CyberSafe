package com.example.demo.chatbot.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.chatbot.service.WhisperService;

@RestController
@RequestMapping("/api/chatbot")
public class TranscribeController {

    private final WhisperService whisperService;

    public TranscribeController(WhisperService whisperService) {
        this.whisperService = whisperService;
    }

    /**
     * POST /api/chatbot/transcribe
     * Reçoit un fichier audio (webm/wav) et retourne le texte transcrit via Groq Whisper.
     */
    @PostMapping("/transcribe")
    public ResponseEntity<?> transcribe(@RequestParam("audio") MultipartFile audioFile) {
        try {
            if (audioFile == null || audioFile.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Fichier audio manquant"));
            }

            String text = whisperService.transcribe(audioFile);

            if (text == null || text.isBlank()) {
                return ResponseEntity.ok(Map.of("text", "", "empty", true));
            }

            return ResponseEntity.ok(Map.of("text", text));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", e.getMessage()));
        }
    }
}
