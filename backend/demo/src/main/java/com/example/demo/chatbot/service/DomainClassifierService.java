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
 * Classifie les messages entrants : cybersécurité ou hors-sujet.
 *
 * Pipeline :
 *   1. Salutation pure          → accepté (O(1))
 *   2. Hors-sujet évident       → rejeté  (O(1))
 *   3. Similarité cosinus NLP   → HuggingFace all-MiniLM-L6-v2
 *   4. Fail-open si API down    → le LLM principal décide
 */
@Service
public class DomainClassifierService {

    private static final Logger log = LoggerFactory.getLogger(DomainClassifierService.class);

    // ── HuggingFace Inference API ─────────────────────────────────────────────
    private static final String HF_URL =
        "https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2/pipeline/feature-extraction";

    /** Seuil de similarité cosinus pour considérer un message comme cyber */
    private static final double SIMILARITY_THRESHOLD = 0.35;

    @Value("${huggingface.api.key:}")
    private String hfApiKey;

    @Value("${chatbot.embedding.enabled:false}")
    private boolean embeddingEnabled;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // ── Phrases de référence cybersécurité ───────────────────────────────────
    private static final List<String> CYBER_REFERENCE_PHRASES = Arrays.asList(
        "mot de passe sécurisé authentification",
        "authentification double facteur 2FA",
        "gestion des identifiants et des comptes",
        "virus malware ransomware cheval de troie",
        "attaque phishing email frauduleux hameçonnage",
        "piratage de compte informatique hacking",
        "protéger ordinateur données personnelles",
        "sécuriser réseau wifi pare-feu firewall",
        "antivirus protection sécurité logiciel",
        "réseau informatique protocoles TCP IP",
        "VPN chiffrement communications tunnel",
        "chiffrement données AES RSA cryptographie",
        "certificat SSL TLS HTTPS sécurité web",
        "vulnérabilité faille sécurité CVE patch",
        "test intrusion pentest audit sécurité",
        "injection SQL XSS failles web OWASP",
        "cybersécurité sécurité informatique",
        "ingénierie sociale manipulation humaine",
        "sauvegarde données backup récupération",
        "RGPD données personnelles confidentialité"
    );

    // ── Embeddings précalculés au démarrage ──────────────────────────────────
    private float[][] referenceEmbeddings = null;

    // ── Salutations pures → court-circuit ────────────────────────────────────
    private static final List<String> PURE_GREETINGS = Arrays.asList(
        "bonjour", "bonsoir", "salut", "hello", "hi", "hey", "coucou",
        "bjr", "bsr", "slt", "bon jour", "bonne nuit", "bonne soirée",
        "bonne journée", "au revoir", "bye", "ciao", "à bientôt",
        "merci", "thanks", "thank you"
    );

    // ── Hors-sujet évident ───────────────────────────────────────────────────
    private static final List<String> HARD_OFF_TOPIC = Arrays.asList(
        "recette de cuisine", "météo demain", "résultat du match",
        "score de foot", "paroles de chanson", "mon horoscope",
        "film à regarder", "series netflix"
    );

    // ── Mots-clés cybersécurité (fallback sans embeddings) ───────────────────
    private static final List<String> CYBER_KEYWORDS = Arrays.asList(
        // Général
        "cybersécurité", "cybersecurite", "sécurité informatique", "securite informatique",
        "sécurité numérique", "securite numerique",
        // Authentification & mots de passe
        "mot de passe", "password", "authentification", "2fa", "mfa",
        "double facteur", "identifiant", "connexion", "login", "compte",
        // Malwares & attaques
        "virus", "malware", "ransomware", "troyen", "cheval de troie", "spyware",
        "adware", "keylogger", "botnet", "rootkit", "worm", "ver informatique",
        "phishing", "hameçonnage", "hameconnage", "spear phishing", "vishing", "smishing",
        "attaque", "hacking", "hacker", "piratage", "intrusion", "exploit",
        "injection sql", "xss", "cross-site", "csrf", "buffer overflow",
        "ddos", "déni de service", "deni de service", "brute force", "credential",
        // Réseau & infrastructure
        "pare-feu", "pare feu", "firewall", "vpn", "réseau", "reseau",
        "wifi", "routeur", "proxy", "dns", "ip address", "adresse ip",
        "port", "tcp", "udp", "protocole", "https", "ssl", "tls",
        // Cryptographie & chiffrement
        "chiffrement", "cryptographie", "cryptage", "aes", "rsa", "sha",
        "certificat", "clé publique", "cle publique", "clé privée", "cle privee",
        "signature numérique", "signature numerique", "hash", "hashage",
        // Outils & pratiques
        "antivirus", "pentest", "test d'intrusion", "audit", "scan",
        "patch", "mise à jour", "mise a jour", "vulnérabilité", "vulnerabilite",
        "cve", "cvss", "owasp", "nist", "iso 27001", "rgpd", "gdpr",
        "sauvegarde", "backup", "chiffrer", "sécuriser", "securiser",
        "pare-feu", "sandbox", "honeypot", "siem", "ids", "ips",
        // Ingénierie sociale
        "ingénierie sociale", "ingenierie sociale", "manipulation", "escroquerie",
        "fraude", "usurpation", "arnaque", "faux email",
        // Données & confidentialité
        "données personnelles", "donnees personnelles", "fuite de données",
        "fuite de donnees", "vol de données", "vol de donnees",
        "confidentialité", "confidentialite", "vie privée", "vie privee",
        "chiffrer", "protéger", "proteger",
        // ── Sécurité enfants & usage d'Internet ──────────────────────────────
        "internet", "en ligne", "online", "réseaux sociaux", "reseaux sociaux",
        "inconnu", "inconnus", "stranger", "prédateur", "predateur",
        "cyberharcèlement", "cyberharcelement", "harcèlement", "harcelement",
        "cyberbullying", "bully",
        "partager", "informations personnelles", "info personnelle",
        "adresse", "numéro de téléphone", "numero de telephone",
        "photo", "image", "selfie", "webcam", "caméra", "camera",
        "jeux vidéo", "jeux video", "jeu en ligne", "gaming",
        "messagerie", "message", "chat", "tchat", "discord", "whatsapp",
        "tiktok", "instagram", "snapchat", "youtube", "twitch",
        "lien suspect", "lien dangereux", "site dangereux", "site suspect",
        "télécharger", "telecharger", "téléchargement", "download",
        "application", "app", "logiciel",
        "signaler", "bloquer", "block", "report",
        "secret", "confidentiel", "privé", "prive",
        "dangereux", "danger", "risque", "menace",
        "protéger", "proteger", "protection", "sécurité", "securite",
        "pirate", "pirater", "piraterait", "voler", "vol",
        "escroc", "arnaqueur", "faux profil", "fausse identité", "fausse identite",
        "usurpation d'identité", "usurpation identite",
        "données", "donnees", "information", "informations",
        "confiance", "méfiance", "mefiance", "prudence"
    );

    // ── Phrases de suivi conversationnel (réponses courtes dans un contexte cyber) ─
    private static final List<String> CONVERSATIONAL_FOLLOWUP = Arrays.asList(
        "non", "oui", "ouais", "nope", "ok", "okay", "d'accord", "daccord",
        "je comprends pas", "je comprends pas", "j'ai pas compris", "jai pas compris",
        "pas compris", "je ne comprends pas", "comprends pas",
        "c'est quoi", "cest quoi", "c'est quoi exactement", "kesako",
        "pourquoi", "comment", "encore", "re", "et alors", "et donc",
        "quoi", "hein", "explique", "explique moi", "dis moi", "dis-moi",
        "c'est grave", "cest grave", "c'est dangereux", "cest dangereux",
        "et si", "que faire", "quoi faire", "aide moi", "j'ai besoin d'aide",
        "merci mais", "je vois pas", "je vois pas le rapport",
        "ça veut dire quoi", "ca veut dire quoi", "ça signifie quoi"
    );

    // ─────────────────────────────────────────────────────────────────────────
    // INITIALISATION AU DÉMARRAGE
    // ─────────────────────────────────────────────────────────────────────────

    @PostConstruct
    public void initReferenceEmbeddings() {
        if (!embeddingEnabled) {
            log.info("[Classifier] Embeddings désactivés — fallback mots-clés actif (chatbot.embedding.enabled=false)");
            return;
        }
        if (hfApiKey == null || hfApiKey.isBlank()) {
            log.warn("[Classifier] HuggingFace API key absente — classification sémantique désactivée");
            return;
        }

        log.info("[Classifier] Initialisation des embeddings de référence ({} phrases) via HuggingFace...",
                 CYBER_REFERENCE_PHRASES.size());

        referenceEmbeddings = new float[CYBER_REFERENCE_PHRASES.size()][];
        int success = 0;
        for (int i = 0; i < CYBER_REFERENCE_PHRASES.size(); i++) {
            referenceEmbeddings[i] = computeEmbedding(CYBER_REFERENCE_PHRASES.get(i));
            if (referenceEmbeddings[i] != null) success++;
            // Pause pour respecter le rate limit HuggingFace gratuit
            try { Thread.sleep(100); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
        }
        log.info("[Classifier] Embeddings initialisés : {}/{} phrases encodées.", success, CYBER_REFERENCE_PHRASES.size());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RÉSULTAT PUBLIC
    // ─────────────────────────────────────────────────────────────────────────

    public static class ClassificationResult {
        public final boolean isCyberSecurity;
        public final String  reason;
        public final double  confidence;

        public ClassificationResult(boolean isCyberSecurity, String reason, double confidence) {
            this.isCyberSecurity = isCyberSecurity;
            this.reason          = reason;
            this.confidence      = confidence;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // POINT D'ENTRÉE PRINCIPAL
    // ─────────────────────────────────────────────────────────────────────────

    public ClassificationResult classify(String message) {
        return classify(message, null);
    }

    /**
     * Classifie un message en tenant compte de l'historique conversationnel.
     * @param message    Le message courant de l'utilisateur
     * @param lastBotMsg Le dernier message du bot (peut être null)
     */
    public ClassificationResult classify(String message, String lastBotMsg) {
        if (message == null || message.isBlank()) {
            return new ClassificationResult(false, "empty", 1.0);
        }

        String lower = message.toLowerCase().trim();

        // Niveau 1 : Salutation pure
        if (isPureGreeting(lower)) {
            return new ClassificationResult(true, "greeting", 1.0);
        }

        // Niveau 2 : Suivi conversationnel court
        // "non", "j'ai pas compris", "pourquoi", etc. après une réponse du bot → on laisse passer
        if (isConversationalFollowup(lower)) {
            log.debug("[Classifier] Suivi conversationnel accepté : '{}'", lower);
            return new ClassificationResult(true, "conversational_followup", 0.85);
        }

        // Niveau 3 : Hors-sujet évident
        if (isHardOffTopic(lower)) {
            return new ClassificationResult(false, "hard_off_topic", 0.98);
        }

        // Niveau 4 : Classification sémantique par embeddings HuggingFace
        if (embeddingEnabled && referenceEmbeddings != null && hfApiKey != null && !hfApiKey.isBlank()) {
            return classifyBySemantic(message);
        }

        // Niveau 5 : Fallback par mots-clés (embeddings désactivés)
        if (containsCyberKeyword(lower)) {
            log.debug("[Classifier] Keyword-match cyber pour : '{}'", message.length() > 60 ? message.substring(0, 60) + "…" : message);
            return new ClassificationResult(true, "keyword", 0.8);
        }

        // Niveau 6 : Hors-sujet par défaut
        log.debug("[Classifier] Hors-sujet (aucun mot-clé cyber) pour : '{}'", message.length() > 60 ? message.substring(0, 60) + "…" : message);
        return new ClassificationResult(false, "no_keyword", 0.7);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // CLASSIFICATION SÉMANTIQUE
    // ─────────────────────────────────────────────────────────────────────────

    private ClassificationResult classifyBySemantic(String message) {
        float[] messageEmbedding = computeEmbedding(message);

        if (messageEmbedding == null) {
            log.warn("[Classifier] Embedding du message échoué — fail-open");
            return new ClassificationResult(true, "embedding_error_failopen", 0.5);
        }

        double maxSimilarity = 0.0;
        int    bestRefIndex  = -1;

        for (int i = 0; i < referenceEmbeddings.length; i++) {
            if (referenceEmbeddings[i] == null) continue;
            double sim = EmbeddingService.cosineSimilarity(messageEmbedding, referenceEmbeddings[i]);
            if (sim > maxSimilarity) {
                maxSimilarity = sim;
                bestRefIndex  = i;
            }
        }

        boolean isCyber = maxSimilarity >= SIMILARITY_THRESHOLD;
        log.info("[Classifier] cyber={} score={} ref='{}' msg='{}'",
                 isCyber, String.format("%.3f", maxSimilarity),
                 bestRefIndex >= 0 ? CYBER_REFERENCE_PHRASES.get(bestRefIndex) : "none",
                 message.length() > 60 ? message.substring(0, 60) + "…" : message);

        return new ClassificationResult(isCyber, "semantic", maxSimilarity);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // APPEL API HUGGINGFACE
    // ─────────────────────────────────────────────────────────────────────────

    private float[] computeEmbedding(String text) {
        try {
            ObjectNode body = objectMapper.createObjectNode();
            com.fasterxml.jackson.databind.node.ArrayNode inputs = objectMapper.createArrayNode();
            inputs.add(text);
            body.set("inputs", inputs);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", "application/json");
            headers.setBearerAuth(hfApiKey);

            HttpEntity<String> entity = new HttpEntity<>(
                objectMapper.writeValueAsString(body), headers
            );

            ResponseEntity<String> resp =
                restTemplate.postForEntity(HF_URL, entity, String.class);

            JsonNode root = objectMapper.readTree(resp.getBody());

            JsonNode embNode;
            if (root.isArray() && root.get(0).isArray()) {
                embNode = root.get(0);
            } else if (root.isArray()) {
                embNode = root;
            } else {
                log.error("[Classifier] Réponse HF inattendue : {}", resp.getBody());
                return null;
            }

            float[] emb = new float[embNode.size()];
            for (int i = 0; i < embNode.size(); i++) {
                emb[i] = (float) embNode.get(i).asDouble();
            }
            return emb;

        } catch (Exception e) {
            log.warn("[Classifier] Erreur HuggingFace : {}", e.getMessage());
            return null;
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────────────────────────────

    private boolean isPureGreeting(String lower) {
        if (lower.length() > 50) return false;
        String clean  = lower.replaceAll("[!?.,;:]", "").trim();
        String[] words = clean.split("\\s+");
        if (words.length > 5) return false;
        for (String word : words) {
            boolean isGreetingWord = PURE_GREETINGS.stream()
                .anyMatch(g -> word.equals(g) || word.startsWith(g));
            if (!isGreetingWord && word.length() > 10) return false;
        }
        return Arrays.stream(words).anyMatch(
            w -> PURE_GREETINGS.stream().anyMatch(g -> w.equals(g) || w.startsWith(g))
        );
    }

    private boolean containsCyberKeyword(String lower) {
        return CYBER_KEYWORDS.stream().anyMatch(lower::contains);
    }

    private boolean isHardOffTopic(String lower) {
        return HARD_OFF_TOPIC.stream().anyMatch(lower::contains);
    }

    /**
     * Détecte les messages de suivi conversationnel courts.
     * Ex : "non", "j'ai pas compris", "pourquoi", "explique moi"
     * Ces messages doivent être traités par le LLM avec le contexte de l'historique.
     */
    private boolean isConversationalFollowup(String lower) {
        String clean = lower.replaceAll("[!?.,;:]", "").trim();
        String[] words = clean.split("\\s+");

        // Mots d'acquiescement / négation / confirmation courts (≤ 8 mots)
        if (words.length <= 8 && !isHardOffTopic(lower)) {
            // Correspondance directe dans la liste
            if (CONVERSATIONAL_FOLLOWUP.stream().anyMatch(f -> clean.equals(f) || clean.contains(f))) {
                return true;
            }
            // Message d'un seul mot court → probablement une réponse
            if (words.length == 1 && words[0].length() <= 6) {
                return true;
            }
            // Patterns de confirmation/incompréhension fréquents
            if (clean.matches(".*(compris|comprends|clair|ok|oki|okay|pigé|pige|vu|good|bien|super|parfait|merci|thanks).*")) {
                return true;
            }
            if (clean.matches(".*(pas compris|comprends pas|compris pas|comprend pas|capte pas|clair pas|explique|repete|repeter|encore|redit|redire).*")) {
                return true;
            }
            if (clean.matches("^(oui|non|ouais|nope|si|nan|yes|no|yep|nah)(\\s+.*)?$")) {
                return true;
            }
        }
        // Phrases de suivi plus longues mais reconnues explicitement
        return CONVERSATIONAL_FOLLOWUP.stream().anyMatch(f -> f.length() > 4 && clean.contains(f));
    }
}



