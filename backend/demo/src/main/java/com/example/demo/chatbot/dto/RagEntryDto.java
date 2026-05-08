package com.example.demo.chatbot.dto;

/**
 * DTO pour créer / modifier une entrée RAG.
 */
public record RagEntryDto(
    String question,
    String answer,
    String category
) {}
