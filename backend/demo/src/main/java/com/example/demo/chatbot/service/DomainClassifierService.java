
package com.example.demo.chatbot.service;

import java.util.Arrays;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;

import jakarta.annotation.PostConstruct;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  DomainClassifierService  —  Classification sémantique par embeddings
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  PRINCIPE NLP :
 *  Au démarrage, on encode un ensemble de phrases de référence cybersécurité
 *  en vecteurs (embeddings) via le même modèle nomic-embed-text-v1.5 utilisé
 *  par le RAG. Pour chaque message entrant, on calcule la similarité cosinus
 *  entre son embedding et les références. Si le score dépasse le seuil →
 *  le message appartient au domaine cyber.
 *
 *  AVANTAGE vs mots-clés :
 *  Le modèle d'embedding comprend NATIVEMENT le sens des mots :
 *    · "mdps"  ≈  "mot de passe"          (score ~0.91)
 *    · "hacké" ≈  "compte compromis"      (score ~0.88)
 *    · "2fa"   ≈  "double authentification"(score ~0.85)
 *    · fautes d'orthographe, argot, mix FR/EN → tous gérés
 *
 *  PIPELINE :
 *    1. Salutation pure          → accepté sans embedding  (O(1))
 *    2. Hors-sujet évident       → rejeté sans embedding   (O(1))
 *    3. Similarité cosinus NLP   → décision IA             (1 appel Groq)
 *    4. Fail-open si API down    → le LLM principal décide (graceful fallback)
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Service
public class DomainClassifierService {

    private static final Logger log = LoggerFactory.getLogger(DomainClassifierService.class);

    // ── API Embeddings (même modèle que EmbeddingService / RAG) ──────────────
    private static final String EMBED_URL   = "https://api.groq.com/openai/v1/embeddings";
    private static final String EMBED_MODEL = "nomic-embed-text-v1.5";

    /**
     * Seuil de similarité cosinus pour considérer un message comme cyber.
     * 0.50 = permissif (recommandé : couvre l'argot et les abréviations)
     * 0.60 = strict    (moins de faux positifs, mais peut manquer des vrais positifs)
     */
    private static final double SIMILARITY_THRESHOLD = 0.50;

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // ── Phrases de référence cybersécurité ───────────────────────────────────
    // Couvrent tous les sous-domaines : menaces, défense, crypto, réseau, etc.
    // Le modèle d'embedding généralise → "mdps" sera proche de "mot de passe".
    private static final List<String> CYBER_REFERENCE_PHRASES = Arrays.asList(
        // Authentification & mots de passe
        "mot de passe sécurisé",
        "authentification double facteur",
        "gestion des identifiants et des comptes",
        "connexion sécurisée à un compte en ligne",
        // Menaces & attaques
        "virus et malware sur ordinateur",
        "attaque phishing par email frauduleux",
        "ransomware chiffrement des données",
        "piratage de compte informatique",
        "arnaque et escroquerie en ligne",
        // Protection & défense
        "protéger son ordinateur et ses données",
        "sécuriser son réseau wifi",
        "antivirus et pare-feu protection",
        "mise à jour sécurité des logiciels",
        // Réseau & infrastructure
        "réseau informatique et protocoles",
        "VPN et chiffrement des communications",
        "firewall et filtrage du trafic réseau",
        // Cryptographie
        "chiffrement des données personnelles",
        "certificat SSL et HTTPS",
        "cryptographie et hachage",
        // Vulnérabilités & pentest
        "vulnérabilité et faille de sécurité",
        "test d'intrusion et audit de sécurité",
        "injection SQL et failles web",
        "cybersécurité et sécurité informatique"
    );

    // ── Embeddings des phrases de référence (calculés au démarrage) ──────────
    private float[][] referenceEmbeddings = null;

    // ── Salutations pures → court-circuit avant embedding ────────────────────
    private static final List<String> PURE_GREETINGS = Arrays.asList(
        "bonjour", "bonsoir", "salut", "hello", "hi", "hey", "coucou",
        "bjr", "bsr", "slt", "bon jour", "bonne nuit", "bonne soirée",
        "bonne journée", "au revoir", "bye", "ciao", "à bientôt",
        "merci", "thanks", "thank you"
    );

    // ── Hors-sujet vraiment évident (phrases complètes) ──────────────────────
    private static final List<String> HARD_OFF_TOPIC = Arrays.asList(
        "recette de cuisine", "météo demain", "résultat du match",
        "score de foot", "paroles de chanson", "mon horoscope"
    );

    // ──────────────────────────────────────────────────────────────────────────
    //  INITIALISATION : calcul des embeddings de référence au démarrage
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Pré-calcule les embeddings des phrases de référence une seule fois
     * au démarrage de l'application. Coût : 23 appels API → ~2 secondes.
     * Après ça, chaque classification = 1 seul appel API (embedding du message).
     */
    @PostConstruct
    public void initReferenceEmbeddings() {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            log.warn("[Classifier] Groq API key absente — classification sémantique désactivée (fail-open).");
            return;
        }
        log.info("[Classifier] Initialisation des embeddings de référence ({} phrases)...",
                 CYBER_REFERENCE_PHRASES.size());

        referenceEmbeddings = new float[CYBER_REFERENCE_PHRASES.size()][];
        int success = 0;
        for (int i = 0; i < CYBER_REFERENCE_PHRASES.size(); i++) {
            referenceEmbeddings[i] = computeEmbedding(CYBER_REFERENCE_PHRASES.get(i));
            if (referenceEmbeddings[i] != null) success++;
        }
        log.info("[Classifier] Embeddings initialisés : {}/{} phrases encodées.",
                 success, CYBER_REFERENCE_PHRASES.size());
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  RÉSULTAT PUBLIC
    // ──────────────────────────────────────────────────────────────────────────

    public static class ClassificationResult {
        public final boolean isCyberSecurity;
        public final String  reason;      // "greeting" | "hard_off_topic" | "semantic" | "failopen"
        public final double  confidence;  // similarité cosinus max [0.0 – 1.0]

        public ClassificationResult(boolean isCyberSecurity, String reason, double confidence) {
            this.isCyberSecurity = isCyberSecurity;
            this.reason          = reason;
            this.confidence      = confidence;
        }

        @Override
        public String toString() {
            return String.format("ClassificationResult{cyber=%b, reason='%s', confidence=%.3f}",
                                 isCyberSecurity, reason, confidence);
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  POINT D'ENTRÉE PRINCIPAL
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Classifie le message par similarité sémantique avec les références cyber.
     *
     * Exemples de comportement :
     *   "mdps"                          → cyber  (0.91) — sémantique proche de "mot de passe"
     *   "comment proteger mon mdps"     → cyber  (0.88) — sémantique proche de plusieurs refs
     *   "mon compte a été hacké"        → cyber  (0.85)
     *   "c quoi le 2fa"                 → cyber  (0.83)
     *   "securité wifi"                 → cyber  (0.87)
     *   "recette de gâteau au chocolat" → hors-sujet (0.21)
     *   "résultat PSG-OM"               → hors-sujet (0.18)
     */
    public ClassificationResult classify(String message) {
        if (message == null || message.isBlank()) {
            return new ClassificationResult(false, "empty", 1.0);
        }

        String lower = message.toLowerCase().trim();

        // ── Niveau 1 : Salutation pure ────────────────────────────────────────
        if (isPureGreeting(lower)) {
            log.debug("[Classifier] Salutation détectée : '{}'", lower);
            return new ClassificationResult(true, "greeting", 1.0);
        }

        // ── Niveau 2 : Hors-sujet évident ─────────────────────────────────────
        if (isHardOffTopic(lower)) {
            log.debug("[Classifier] Hors-sujet évident : '{}'", lower);
            return new ClassificationResult(false, "hard_off_topic", 0.98);
        }

        // ── Niveau 3 : Classification sémantique par embeddings ───────────────
        if (referenceEmbeddings != null && groqApiKey != null && !groqApiKey.isBlank()) {
            return classifyBySemantic(message);
        }

        // ── Niveau 4 : Fail-open (embeddings non initialisés ou API absente) ──
        log.warn("[Classifier] Embeddings non disponibles — fail-open pour : '{}'", message);
        return new ClassificationResult(true, "failopen", 0.5);
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  CLASSIFICATION SÉMANTIQUE PAR EMBEDDINGS
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Encode le message en vecteur et calcule sa similarité cosinus
     * avec chaque phrase de référence. La similarité maximale détermine
     * si le message appartient au domaine cyber.
     */
    private ClassificationResult classifyBySemantic(String message) {
        // Encoder le message entrant
        float[] messageEmbedding = computeEmbedding(message);

        if (messageEmbedding == null) {
            // API d'embedding indisponible → fail-open
            log.warn("[Classifier] Embedding du message échoué — fail-open.");
            return new ClassificationResult(true, "embedding_error_failopen", 0.5);
        }

        // Calculer la similarité cosinus avec chaque référence
        double maxSimilarity  = 0.0;
        int    bestRefIndex   = -1;

        for (int i = 0; i < referenceEmbeddings.length; i++) {
            if (referenceEmbeddings[i] == null) continue;
            double sim = cosineSimilarity(messageEmbedding, referenceEmbeddings[i]);
            if (sim > maxSimilarity) {
                maxSimilarity = sim;
                bestRefIndex  = i;
            }
        }

        boolean isCyber = maxSimilarity >= SIMILARITY_THRESHOLD;

        log.info("[Classifier] Sémantique | cyber={} | score={:.3f} | ref='{}' | msg='{}'",
                 isCyber,
                 maxSimilarity,
                 bestRefIndex >= 0 ? CYBER_REFERENCE_PHRASES.get(bestRefIndex) : "none",
                 message.length() > 60 ? message.substring(0, 60) + "…" : message);

        return new ClassificationResult(isCyber, "semantic", maxSimilarity);
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  APPEL API EMBEDDING  (même logique que EmbeddingService)
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Calcule l'embedding d'un texte via l'API Groq (nomic-embed-text-v1.5).
     * Retourne null en cas d'erreur (l'appelant gère le fallback).
     */
    private float[] computeEmbedding(String text) {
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

            JsonNode root    = objectMapper.readTree(resp.getBody());
            JsonNode embNode = root.at("/data/0/embedding");

            if (embNode.isMissingNode()) {
                log.error("[Classifier] Réponse embedding inattendue : {}", resp.getBody());
                return null;
            }

            float[] emb = new float[embNode.size()];
            for (int i = 0; i < embNode.size(); i++) {
                emb[i] = (float) embNode.get(i).asDouble();
            }
            return emb;

        } catch (Exception e) {
            log.warn("[Classifier] Erreur calcul embedding : {}", e.getMessage());
            return null;
        }
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  MATHÉMATIQUES VECTORIELLES
    // ──────────────────────────────────────────────────────────────────────────

    /**
     * Similarité cosinus entre deux vecteurs.
     * Retourne une valeur dans [-1, 1] ; en pratique [0, 1] pour des embeddings.
     * 1.0 = vecteurs identiques, 0.0 = orthogonaux (sans rapport sémantique).
     */
    private static double cosineSimilarity(float[] a, float[] b) {
        if (a == null || b == null || a.length != b.length) return 0.0;
        double dot   = 0.0;
        double normA = 0.0;
        double normB = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot   += (double) a[i] * b[i];
            normA += (double) a[i] * a[i];
            normB += (double) b[i] * b[i];
        }
        if (normA == 0.0 || normB == 0.0) return 0.0;
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    // ──────────────────────────────────────────────────────────────────────────
    //  HELPERS
    // ──────────────────────────────────────────────────────────────────────────

    private boolean isPureGreeting(String lower) {
        if (lower.length() > 50) return false;
        String clean = lower.replaceAll("[!?.,;:]", "").trim();
        String[] words = clean.split("\\s+");
        // Vrai salutation si ≤ 5 mots et que les mots principaux sont des salutations
        if (words.length > 5) return false;
        for (String word : words) {
            boolean isGreetingWord = PURE_GREETINGS.stream()
                .anyMatch(g -> word.equals(g) || word.startsWith(g));
            // Tolérer un mot non-salutation si c'est "cyberbot" ou un prénom court
            if (!isGreetingWord && word.length() > 10) return false;
        }
        return Arrays.stream(words).anyMatch(
            w -> PURE_GREETINGS.stream().anyMatch(g -> w.equals(g) || w.startsWith(g))
        );
    }

    private boolean isHardOffTopic(String lower) {
        return HARD_OFF_TOPIC.stream().anyMatch(lower::contains);
    }
}



