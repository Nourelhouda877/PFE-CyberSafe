package com.example.demo.chatbot.dto;

import java.time.LocalDateTime;

/**
 * DTO représentant un échange (question + réponse) dans l'historique.
 */
public class ChatHistoryResponse {

    private Long   id;
    private String userMessage;   // ce que l'utilisateur a écrit
    private String botResponse;   // ce que le bot a répondu
    private LocalDateTime timestamp;

    public ChatHistoryResponse() {}

    public ChatHistoryResponse(Long id, String userMessage, String botResponse, LocalDateTime timestamp) {
        this.id          = id;
        this.userMessage = userMessage;
        this.botResponse = botResponse;
        this.timestamp   = timestamp;
    }

    public Long          getId()          { return id; }
    public void          setId(Long id)   { this.id = id; }

    public String        getUserMessage()               { return userMessage; }
    public void          setUserMessage(String m)       { this.userMessage = m; }

    public String        getBotResponse()               { return botResponse; }
    public void          setBotResponse(String r)       { this.botResponse = r; }

    public LocalDateTime getTimestamp()                 { return timestamp; }
    public void          setTimestamp(LocalDateTime t)  { this.timestamp = t; }
}
