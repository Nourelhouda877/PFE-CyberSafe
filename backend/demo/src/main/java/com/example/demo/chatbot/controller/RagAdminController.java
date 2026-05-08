package com.example.demo.chatbot.controller;

import com.example.demo.chatbot.dto.RagEntryDto;
import com.example.demo.chatbot.entity.RagEntry;
import com.example.demo.chatbot.repository.RagEntryRepository;
import com.example.demo.chatbot.service.EmbeddingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * API REST pour gérer la base de connaissances RAG.
 * Accessible uniquement par les ADMIN.
 *
 * Endpoints :
 *   GET    /api/chatbot/rag                 – liste toutes les entrées
 *   POST   /api/chatbot/rag                 – ajoute une paire Q/R
 *   PUT    /api/chatbot/rag/{id}            – modifie une entrée
 *   DELETE /api/chatbot/rag/{id}            – supprime une entrée
 *   POST   /api/chatbot/rag/reindex         – ré-indexe tous les embeddings
 *   GET    /api/chatbot/rag/search?q=...    – recherche sémantique (test)
 */
@RestController
@RequestMapping("/api/chatbot/rag")
public class RagAdminController {

    private final RagEntryRepository ragRepo;
    private final EmbeddingService   embeddingService;

    public RagAdminController(RagEntryRepository ragRepo,
                              EmbeddingService embeddingService) {
        this.ragRepo          = ragRepo;
        this.embeddingService = embeddingService;
    }

    /* ── Lister toutes les entrées ────────────────────────────────────────── */

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<RagEntry>> listAll() {
        return ResponseEntity.ok(ragRepo.findAll());
    }

    /* ── Ajouter une paire Q/R ────────────────────────────────────────────── */

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addEntry(@RequestBody RagEntryDto dto) {
        if (dto.question() == null || dto.question().isBlank()) {
            return ResponseEntity.badRequest().body("La question est obligatoire.");
        }
        if (dto.answer() == null || dto.answer().isBlank()) {
            return ResponseEntity.badRequest().body("La réponse est obligatoire.");
        }
        if (ragRepo.existsByQuestion(dto.question())) {
            return ResponseEntity.badRequest()
                .body("Une entrée avec cette question existe déjà.");
        }

        RagEntry entry = new RagEntry();
        entry.setQuestion(dto.question());
        entry.setAnswer(dto.answer());
        entry.setCategory(dto.category());
        ragRepo.save(entry);

        // Calcul asynchrone de l'embedding
        embeddingService.indexRagEntry(entry);

        return ResponseEntity.ok(entry);
    }

    /* ── Modifier une entrée ─────────────────────────────────────────────── */

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateEntry(@PathVariable Long id,
                                         @RequestBody RagEntryDto dto) {
        return ragRepo.findById(id).map(entry -> {
            if (dto.question() != null) entry.setQuestion(dto.question());
            if (dto.answer()   != null) entry.setAnswer(dto.answer());
            if (dto.category() != null) entry.setCategory(dto.category());

            // Ré-indexer l'embedding si la question a changé
            entry.setQuestionEmbeddingCsv(null);
            ragRepo.save(entry);
            embeddingService.indexRagEntry(entry);

            return ResponseEntity.ok(entry);
        }).orElse(ResponseEntity.notFound().build());
    }

    /* ── Supprimer une entrée ────────────────────────────────────────────── */

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteEntry(@PathVariable Long id) {
        if (!ragRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        ragRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", id));
    }

    /* ── Ré-indexer tous les embeddings ──────────────────────────────────── */

    @PostMapping("/reindex")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> reindexAll() {
        int count = embeddingService.reindexAll();
        return ResponseEntity.ok(Map.of(
            "message", "Ré-indexation terminée",
            "indexed", count
        ));
    }

    /* ── Recherche sémantique (test/debug) ───────────────────────────────── */

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> semanticSearch(@RequestParam String q) {
        EmbeddingService.RagMatch match = embeddingService.findBestMatch(q);
        if (match == null) {
            return ResponseEntity.ok(Map.of("found", false, "message", "Aucun match au-dessus du seuil"));
        }
        return ResponseEntity.ok(Map.of(
            "found",    true,
            "score",    match.score,
            "question", match.entry.getQuestion(),
            "answer",   match.entry.getAnswer(),
            "category", match.entry.getCategory() != null ? match.entry.getCategory() : ""
        ));
    }
}

