package com.example.demo.chatbot.controller;

import com.example.demo.chatbot.dto.ChatRequest;
import com.example.demo.chatbot.dto.ChatResponse;
import com.example.demo.chatbot.dto.ChatHistoryResponse;
import com.example.demo.chatbot.service.ChatbotService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chatbot")
public class ChatbotController {

    private final ChatbotService chatbotService;

    public ChatbotController(ChatbotService chatbotService) {
        this.chatbotService = chatbotService;
    }

    /**
     * POST /api/chatbot/message
     */
    @PostMapping("/message")
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request,
                                             Authentication authentication) {
        String email = authentication != null ? authentication.getName() : null;
        ChatResponse response = chatbotService.chat(request, email);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/chatbot/history
     */
    @GetMapping("/history")
    public ResponseEntity<List<ChatHistoryResponse>> getHistory(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        List<ChatHistoryResponse> history = chatbotService.getHistory(authentication.getName());
        return ResponseEntity.ok(history);
    }

    /**
     * DELETE /api/chatbot/history
     */
    @DeleteMapping("/history")
    public ResponseEntity<Void> clearHistory(Authentication authentication) {
        if (authentication == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        chatbotService.clearHistory(authentication.getName());
        return ResponseEntity.noContent().build();
    }

    /** Health check */
    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("CyberBot is online");
    }
}
