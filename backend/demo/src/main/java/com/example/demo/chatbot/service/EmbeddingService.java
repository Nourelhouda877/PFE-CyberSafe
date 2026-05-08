package com.example.demo.chatbot.service;

import com.example.demo.chatbot.entity.RagEntry;
import com.example.demo.chatbot.repository.RagEntryRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Arrays;
import java.util.List;

/**
 * Service de calcul et de recherche d'embeddings vectoriels.
 *
 * Utilise l'API d'embedding de Groq (modèle nomic-embed-text-v1.5 via OpenRouter)
 * pour transformer les questions en vecteurs et calculer la similarité cosinus.
 *
 * En cas d'échec de l'API (quota, réseau), le service bascule automatiquement
 * sur une similarité TF-IDF simplifiée (fallback).
 */
@Service
public class EmbeddingService {

    private static final Logger log = LoggerFactory.getLogger(EmbeddingService.class);

    /* ── Configuration API ── */
    private static final String EMBED_URL   = "https://api.groq.com/openai/v1/embeddings";
    private static final String EMBED_MODEL = "nomic-embed-text-v1.5";

    /** Seuil de similarité cosinus pour considérer deux questions comme identiques */
    public static final double SIMILARITY_THRESHOLD = 0.82;

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final RestTemplate         restTemplate  = new RestTemplate();
    private final ObjectMapper         objectMapper  = new ObjectMapper();
    private final RagEntryRepository   ragRepo;

    public EmbeddingService(RagEntryRepository ragRepo) {
        this.ragRepo = ragRepo;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // API PUBLIQUE
    // ─────────────────────────────────────────────────────────────────────────

    /**
     * Calcule l'embedding d'un texte via l'API Groq.
     * @return vecteur float[] ou null si l'API échoue
     */
    public float[] computeEmbedding(String text) {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            log.warn("GROQ_API_KEY absent — embedding désactivé");
            return null;
        }
        try {
            ObjectNode body = objectMapper.createObjectNode();
            body.put("model", EMBED_MODEL);
            body.put("input", text);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(groqApiKey);

            HttpEntity<String> entity = new HttpEntity<>(
                objectMapper.writeValueAsString(body), headers
            );

            ResponseEntity<String> resp =
                restTemplate.postForEntity(EMBED_URL, entity, String.class);

            JsonNode root = objectMapper.readTree(resp.getBody());
            JsonNode embNode = root.at("/data/0/embedding");

            if (embNode.isMissingNode()) {
                log.error("Réponse embedding inattendue : {}", resp.getBody());
                return null;
            }

            float[] emb = new float[embNode.size()];
            for (int i = 0; i < embNode.size(); i++) {
                emb[i] = (float) embNode.get(i).asDouble();
            }
            return emb;

        } catch (Exception e) {
            log.warn("Échec calcul embedding : {}", e.getMessage());
            return null;
        }
    }

    /**
     * Cherche l'entrée RAG la plus similaire à la question posée.
     * Retourne null si aucune correspondance dépasse le seuil.
     */
    public RagMatch findBestMatch(String userQuestion) {
        List<RagEntry> entries = ragRepo.findAllWithEmbeddings();
        if (entries.isEmpty()) return null;

        /* Essayer d'abord la similarité vectorielle */
        float[] queryEmb = computeEmbedding(userQuestion);

        if (queryEmb != null) {
            return findByVectorSimilarity(userQuestion, queryEmb, entries);
        }

        /* Fallback TF-IDF simplifié si l'API est indisponible */
        log.info("Fallback TF-IDF pour la recherche RAG");
        return findByTfIdfFallback(userQuestion, entries);
    }

    /**
     * Calcule l'embedding d'une entrée RAG et le persiste (CSV).
     */
    public void indexRagEntry(RagEntry entry) {
        float[] emb = computeEmbedding(entry.getQuestion());
        if (emb != null) {
            entry.setQuestionEmbeddingCsv(floatArrayToCsv(emb));
            ragRepo.save(entry);
            log.info("Entrée RAG indexée : id={}", entry.getId());
        }
    }

    /**
     * Ré-indexe toutes les entrées RAG sans embedding.
     */
    public int reindexAll() {
        List<RagEntry> all = ragRepo.findAll();
        int count = 0;
        for (RagEntry e : all) {
            if (e.getQuestionEmbeddingCsv() == null) {
                indexRagEntry(e);
                count++;
            }
        }
        return count;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS PRIVÉS
    // ─────────────────────────────────────────────────────────────────────────

    private RagMatch findByVectorSimilarity(String question, float[] queryEmb, List<RagEntry> entries) {
        RagEntry best = null;
        double   bestScore = -1;

        for (RagEntry e : entries) {
            float[] entryEmb = csvToFloatArray(e.getQuestionEmbeddingCsv());
            if (entryEmb == null) continue;
            double score = cosineSimilarity(queryEmb, entryEmb);
            if (score > bestScore) {
                bestScore = score;
                best      = e;
            }
        }

        if (best != null && bestScore >= SIMILARITY_THRESHOLD) {
            log.info("RAG match vectoriel — score={} question='{}'", bestScore, best.getQuestion());
            return new RagMatch(best, bestScore);
        }
        return null;
    }

    /** Similarité TF-IDF simplifié : overlapping de tokens normalisé */
    private RagMatch findByTfIdfFallback(String question, List<RagEntry> entries) {
        String[] qTokens = tokenize(question);
        RagEntry best    = null;
        double   bestScore = -1;

        for (RagEntry e : entries) {
            String[] eTokens = tokenize(e.getQuestion());
            double score = jaccardSimilarity(qTokens, eTokens);
            if (score > bestScore) {
                bestScore = score;
                best      = e;
            }
        }

        // Seuil plus bas pour le fallback (moins précis)
        if (best != null && bestScore >= 0.35) {
            log.info("RAG match TF-IDF fallback — score={}", bestScore);
            return new RagMatch(best, bestScore);
        }
        return null;
    }

    // ─── Maths vectorielles ──────────────────────────────────────────────────

    public static double cosineSimilarity(float[] a, float[] b) {
        if (a == null || b == null || a.length != b.length) return 0;
        double dot = 0, normA = 0, normB = 0;
        for (int i = 0; i < a.length; i++) {
            dot   += a[i] * b[i];
            normA += a[i] * a[i];
            normB += b[i] * b[i];
        }
        if (normA == 0 || normB == 0) return 0;
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    private static double jaccardSimilarity(String[] a, String[] b) {
        java.util.Set<String> setA = new java.util.HashSet<>(Arrays.asList(a));
        java.util.Set<String> setB = new java.util.HashSet<>(Arrays.asList(b));
        java.util.Set<String> intersection = new java.util.HashSet<>(setA);
        intersection.retainAll(setB);
        java.util.Set<String> union = new java.util.HashSet<>(setA);
        union.addAll(setB);
        return union.isEmpty() ? 0 : (double) intersection.size() / union.size();
    }

    private static String[] tokenize(String text) {
        return text.toLowerCase()
                   .replaceAll("[^a-zàâçéèêëîïôûùüÿœæ0-9 ]", " ")
                   .trim()
                   .split("\\s+");
    }

    // ─── Sérialisation CSV ───────────────────────────────────────────────────

    public static String floatArrayToCsv(float[] arr) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(',');
            sb.append(arr[i]);
        }
        return sb.toString();
    }

    public static float[] csvToFloatArray(String csv) {
        if (csv == null || csv.isBlank()) return null;
        try {
            String[] parts = csv.split(",");
            float[]  arr   = new float[parts.length];
            for (int i = 0; i < parts.length; i++) {
                arr[i] = Float.parseFloat(parts[i].trim());
            }
            return arr;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // ─── Classe interne résultat ─────────────────────────────────────────────

    public static class RagMatch {
        public final RagEntry entry;
        public final double   score;

        public RagMatch(RagEntry entry, double score) {
            this.entry = entry;
            this.score = score;
        }
    }
}
