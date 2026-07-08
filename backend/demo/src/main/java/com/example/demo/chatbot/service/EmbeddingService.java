package com.example.demo.chatbot.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.demo.chatbot.entity.RagEntry;
import com.example.demo.chatbot.repository.RagEntryRepository;

/**
 * Service RAG amélioré — BM25 + Synonymes FR/EN + Bi-grammes.
 * 100% local, sans API externe.
 *
 * Algorithme :
 *   1. Tokenisation avec normalisation des accents
 *   2. Suppression des stop-words
 *   3. Expansion des synonymes cybersécurité FR/EN
 *   4. Génération de bi-grammes
 *   5. Score BM25 (bien supérieur au Jaccard simple)
 *   6. Bonus catégorie pour affiner la précision
 */
@Service
public class EmbeddingService {

    private static final Logger log = LoggerFactory.getLogger(EmbeddingService.class);

    /** Seuil BM25 normalisé */
    public static final double SIMILARITY_THRESHOLD = 0.15;

    /** Paramètres BM25 */
    private static final double K1 = 1.5;
    private static final double B  = 0.75;

    private final RagEntryRepository ragRepo;

    // ── Synonymes cybersécurité FR ↔ Terme canonique ─────────────────────────
    private static final Map<String, String> SYNONYMES = new HashMap<>();
    static {
        // Mots de passe
        SYNONYMES.put("password",       "motdepasse");
        SYNONYMES.put("passwd",         "motdepasse");
        SYNONYMES.put("passe",          "motdepasse");
        SYNONYMES.put("identifiant",    "motdepasse");
        SYNONYMES.put("mdp",            "motdepasse");
        SYNONYMES.put("pwd",            "motdepasse");
        SYNONYMES.put("credential",     "motdepasse");
        // Authentification
        SYNONYMES.put("2fa",            "authentification");
        SYNONYMES.put("mfa",            "authentification");
        SYNONYMES.put("auth",           "authentification");
        SYNONYMES.put("facteur",        "authentification");
        SYNONYMES.put("verification",   "authentification");
        SYNONYMES.put("login",          "authentification");
        SYNONYMES.put("connexion",      "authentification");
        SYNONYMES.put("yubikey",        "authentification");
        // Phishing
        SYNONYMES.put("hameconnage",    "phishing");
        SYNONYMES.put("arnaque",        "phishing");
        SYNONYMES.put("fraude",         "phishing");
        SYNONYMES.put("escroquerie",    "phishing");
        SYNONYMES.put("smishing",       "phishing");
        SYNONYMES.put("vishing",        "phishing");
        SYNONYMES.put("spearphishing",  "phishing");
        SYNONYMES.put("email",          "phishing");
        SYNONYMES.put("mail",           "phishing");
        SYNONYMES.put("lien",           "phishing");
        // Malware
        SYNONYMES.put("virus",          "malware");
        SYNONYMES.put("ransomware",     "malware");
        SYNONYMES.put("rancongiciel",   "malware");
        SYNONYMES.put("trojan",         "malware");
        SYNONYMES.put("spyware",        "malware");
        SYNONYMES.put("infection",      "malware");
        SYNONYMES.put("infecte",        "malware");
        SYNONYMES.put("cryptojacking",  "malware");
        SYNONYMES.put("rootkit",        "malware");
        SYNONYMES.put("logicielmalveil","malware");
        // Réseau
        SYNONYMES.put("wifi",           "reseau");
        SYNONYMES.put("vpn",            "reseau");
        SYNONYMES.put("firewall",       "reseau");
        SYNONYMES.put("parefeu",        "reseau");
        SYNONYMES.put("ddos",           "reseau");
        SYNONYMES.put("mitm",           "reseau");
        SYNONYMES.put("routeur",        "reseau");
        // Chiffrement
        SYNONYMES.put("encryption",     "chiffrement");
        SYNONYMES.put("aes",            "chiffrement");
        SYNONYMES.put("rsa",            "chiffrement");
        SYNONYMES.put("ssl",            "chiffrement");
        SYNONYMES.put("tls",            "chiffrement");
        SYNONYMES.put("https",          "chiffrement");
        SYNONYMES.put("certificat",     "chiffrement");
        SYNONYMES.put("cryptographie",  "chiffrement");
        SYNONYMES.put("hachage",        "chiffrement");
        SYNONYMES.put("sha",            "chiffrement");
        // Vulnérabilités
        SYNONYMES.put("faille",         "vulnerabilite");
        SYNONYMES.put("cve",            "vulnerabilite");
        SYNONYMES.put("patch",          "vulnerabilite");
        SYNONYMES.put("injection",      "vulnerabilite");
        SYNONYMES.put("sql",            "vulnerabilite");
        SYNONYMES.put("xss",            "vulnerabilite");
        SYNONYMES.put("owasp",          "vulnerabilite");
        SYNONYMES.put("zeroday",        "vulnerabilite");
        SYNONYMES.put("exploit",        "vulnerabilite");
        // Sauvegarde
        SYNONYMES.put("backup",         "sauvegarde");
        SYNONYMES.put("restauration",   "sauvegarde");
        SYNONYMES.put("recuperation",   "sauvegarde");
        SYNONYMES.put("copie",          "sauvegarde");
        // Données / RGPD
        SYNONYMES.put("rgpd",           "donnees");
        SYNONYMES.put("gdpr",           "donnees");
        SYNONYMES.put("confidentialite","donnees");
        SYNONYMES.put("prive",          "donnees");
        SYNONYMES.put("privee",         "donnees");
        SYNONYMES.put("cookie",         "donnees");
        // Sécurité générale
        SYNONYMES.put("proteger",       "securite");
        SYNONYMES.put("securiser",      "securite");
        SYNONYMES.put("antivirus",      "securite");
        SYNONYMES.put("protection",     "securite");
        SYNONYMES.put("cybersecurite",  "securite");
        SYNONYMES.put("piratage",       "securite");
        SYNONYMES.put("hacker",         "securite");
        SYNONYMES.put("pirate",         "securite");
        SYNONYMES.put("attaque",        "securite");
        // Ingénierie sociale
        SYNONYMES.put("sociale",        "ingenieriesociale");
        SYNONYMES.put("manipulation",   "ingenieriesociale");
        SYNONYMES.put("pretexte",       "ingenieriesociale");
        SYNONYMES.put("baiting",        "ingenieriesociale");
        // Mobile
        SYNONYMES.put("smartphone",     "mobile");
        SYNONYMES.put("telephone",      "mobile");
        SYNONYMES.put("android",        "mobile");
        SYNONYMES.put("iphone",         "mobile");
        SYNONYMES.put("application",    "mobile");
        // Entreprise
        SYNONYMES.put("byod",           "entreprise");
        SYNONYMES.put("siem",           "entreprise");
        SYNONYMES.put("iso27001",       "entreprise");
        SYNONYMES.put("nist",           "entreprise");
        SYNONYMES.put("privilege",      "entreprise");
        // Enfants
        SYNONYMES.put("mineur",         "enfants");
        SYNONYMES.put("jeune",          "enfants");
        SYNONYMES.put("harcelement",    "enfants");
        SYNONYMES.put("cyberharcèlement","enfants");
        SYNONYMES.put("enfant",         "enfants");
        // Pentest
        SYNONYMES.put("pentest",        "pentest");
        SYNONYMES.put("intrusion",      "pentest");
        SYNONYMES.put("audit",          "pentest");
        SYNONYMES.put("ethique",        "pentest");
        SYNONYMES.put("whitehats",      "pentest");
        SYNONYMES.put("bughunter",      "pentest");
    }

    // ── Stop-words FR/EN ──────────────────────────────────────────────────────
    private static final Set<String> STOP_WORDS = new HashSet<>(Arrays.asList(
        "le","la","les","un","une","des","de","du","au","aux","en","et","ou",
        "est","sont","a","dans","par","pour","sur","avec","sans","que","qui",
        "quoi","comment","pourquoi","quand","quel","quelle","quels","si",
        "je","tu","il","elle","nous","vous","ils","elles","on","ce","se",
        "me","te","ne","pas","plus","tres","bien","tout","tous","toute","aussi",
        "the","an","is","are","was","were","be","been","have","has","had",
        "do","does","did","will","would","could","should","may","might","can",
        "of","in","on","at","to","for","with","by","from","into","about",
        "my","your","his","her","its","our","their","this","that","these","those",
        "cest","quest","quest","comment","faire","utiliser","savoir"
    ));

    public EmbeddingService(RagEntryRepository ragRepo) {
        this.ragRepo = ragRepo;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // API PUBLIQUE
    // ─────────────────────────────────────────────────────────────────────────

    /** Conservé pour compatibilité — BM25 ne nécessite pas de vecteurs */
    public float[] computeEmbedding(String text) { return null; }

    /** BM25 ne nécessite pas de pré-indexation */
    public void indexRagEntry(RagEntry entry) {
        log.debug("[RAG] BM25 local — pas d'indexation requise id={}", entry.getId());
    }

    /** BM25 ne nécessite pas de ré-indexation */
    public int reindexAll() {
        log.info("[RAG] BM25 local — ré-indexation non nécessaire (0 appels API)");
        return ragRepo.findAll().size();
    }

    /**
     * Trouve la meilleure correspondance RAG via BM25 + synonymes + bi-grammes.
     */
    public RagMatch findBestMatch(String userQuestion) {
        List<RagEntry> entries = ragRepo.findAll();
        if (entries.isEmpty()) {
            log.info("[RAG] Base RAG vide");
            return null;
        }

        // Tokeniser et enrichir la question utilisateur
        List<String> qTokens = enrichTokens(tokenize(userQuestion));
        if (qTokens.isEmpty()) return null;

        // Construire le corpus enrichi (question + réponse de chaque entrée)
        List<List<String>> corpus = entries.stream()
            .map(e -> enrichTokens(tokenize(e.getQuestion() + " " + e.getAnswer())))
            .collect(Collectors.toList());

        // Longueur moyenne des documents
        double avgdl = corpus.stream().mapToInt(List::size).average().orElse(15.0);

        // IDF pour chaque terme de la requête
        Map<String, Double> idf = computeIdf(qTokens, corpus);

        // Scorer chaque entrée RAG
        RagEntry best      = null;
        double   bestScore = -1;

        for (int i = 0; i < entries.size(); i++) {
            double score = bm25Score(qTokens, corpus.get(i), idf, avgdl);
            score += categoryBonus(userQuestion, entries.get(i));
            if (score > bestScore) {
                bestScore = score;
                best      = entries.get(i);
            }
        }

        // Normalisation (BM25 ≈ 0-15+ selon longueur)
        double normalized = Math.min(1.0, bestScore / 12.0);

        if (best != null && normalized >= SIMILARITY_THRESHOLD) {
            log.info("[RAG] ✅ Match BM25 — score={} q='{}'",
                String.format("%.3f", normalized),
                best.getQuestion().substring(0, Math.min(60, best.getQuestion().length())));
            return new RagMatch(best, normalized);
        }

        log.info("[RAG] Aucun match BM25 (seuil={}) — best={}",
            SIMILARITY_THRESHOLD, String.format("%.3f", normalized));
        return null;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // BM25
    // ─────────────────────────────────────────────────────────────────────────

    private double bm25Score(List<String> query, List<String> doc,
                              Map<String, Double> idf, double avgdl) {
        double score = 0.0;
        int    dl    = doc.size();
        Map<String, Long> tf = doc.stream()
            .collect(Collectors.groupingBy(t -> t, Collectors.counting()));

        for (String term : new HashSet<>(query)) {
            if (!idf.containsKey(term)) continue;
            long   freq  = tf.getOrDefault(term, 0L);
            double tfVal = (freq * (K1 + 1)) / (freq + K1 * (1 - B + B * dl / avgdl));
            score += idf.get(term) * tfVal;
        }
        return score;
    }

    private Map<String, Double> computeIdf(List<String> query, List<List<String>> corpus) {
        int N = corpus.size();
        Map<String, Double> idf = new HashMap<>();
        for (String term : new HashSet<>(query)) {
            long df = corpus.stream().filter(doc -> doc.contains(term)).count();
            idf.put(term, Math.log((N - df + 0.5) / (df + 0.5) + 1));
        }
        return idf;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TOKENISATION
    // ─────────────────────────────────────────────────────────────────────────

    private List<String> tokenize(String text) {
        if (text == null || text.isBlank()) return Collections.emptyList();
        String normalized = text.toLowerCase()
            .replaceAll("[àâä]", "a").replaceAll("[éèêë]", "e")
            .replaceAll("[îï]", "i").replaceAll("[ôö]", "o")
            .replaceAll("[ùûü]", "u").replaceAll("[ç]", "c")
            .replaceAll("[^a-z0-9 ]", " ").trim();

        return Arrays.stream(normalized.split("\\s+"))
            .filter(t -> t.length() > 1)
            .filter(t -> !STOP_WORDS.contains(t))
            .collect(Collectors.toList());
    }

    private List<String> enrichTokens(List<String> tokens) {
        List<String> enriched = new ArrayList<>(tokens);

        // Expansion synonymes
        for (String t : tokens) {
            String syn = SYNONYMES.get(t);
            if (syn != null && !enriched.contains(syn)) enriched.add(syn);
        }

        // Bi-grammes
        for (int i = 0; i < tokens.size() - 1; i++) {
            enriched.add(tokens.get(i) + "_" + tokens.get(i + 1));
        }

        return enriched;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // BONUS CATÉGORIE
    // ─────────────────────────────────────────────────────────────────────────

    private double categoryBonus(String question, RagEntry entry) {
        if (entry.getCategory() == null) return 0;
        String q = question.toLowerCase()
            .replaceAll("[àâä]", "a").replaceAll("[éèêë]", "e")
            .replaceAll("[îï]", "i").replaceAll("[ôö]", "o")
            .replaceAll("[ùûü]", "u").replaceAll("[ç]", "c");
        String cat = entry.getCategory().toLowerCase().replace("-", "");

        if (q.contains(cat)) return 2.5;
        for (Map.Entry<String, String> syn : SYNONYMES.entrySet()) {
            if (q.contains(syn.getKey()) && syn.getValue().contains(cat)) return 2.0;
        }
        return 0;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // MÉTHODES STATIQUES (compatibilité)
    // ─────────────────────────────────────────────────────────────────────────

    public static double cosineSimilarity(float[] a, float[] b) {
        if (a == null || b == null || a.length != b.length) return 0;
        double dot = 0, normA = 0, normB = 0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i]; normA += a[i] * a[i]; normB += b[i] * b[i];
        }
        return (normA == 0 || normB == 0) ? 0 : dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    public static String floatArrayToCsv(float[] arr) {
        if (arr == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < arr.length; i++) { if (i > 0) sb.append(','); sb.append(arr[i]); }
        return sb.toString();
    }

    public static float[] csvToFloatArray(String csv) {
        if (csv == null || csv.isBlank()) return null;
        try {
            String[] p = csv.split(",");
            float[] a = new float[p.length];
            for (int i = 0; i < p.length; i++) a[i] = Float.parseFloat(p[i].trim());
            return a;
        } catch (NumberFormatException e) { return null; }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RÉSULTAT
    // ─────────────────────────────────────────────────────────────────────────

    public static class RagMatch {
        public final RagEntry entry;
        public final double   score;
        public RagMatch(RagEntry entry, double score) {
            this.entry = entry;
            this.score = score;
        }
    }
}




