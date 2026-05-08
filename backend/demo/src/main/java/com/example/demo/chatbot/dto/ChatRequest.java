package com.example.demo.chatbot.dto;

import java.util.List;

public class ChatRequest {

    private String message;
    private List<MessageHistory> history;

    public static class MessageHistory {
        private String role;   // "user" | "assistant"
        private String content;

        public String getRole()    { return role; }
        public void setRole(String role) { this.role = role; }
        public String getContent() { return content; }
        public void setContent(String content) { this.content = content; }
    }

    public String getMessage()          { return message; }
    public void setMessage(String msg)  { this.message = msg; }
    public List<MessageHistory> getHistory()            { return history; }
    public void setHistory(List<MessageHistory> history){ this.history = history; }
}
