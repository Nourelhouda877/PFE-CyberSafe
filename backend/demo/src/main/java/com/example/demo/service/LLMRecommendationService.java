package com.example.demo.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.dto.LLMGenerateRequest;
import com.example.demo.dto.LevelRecommendationRequest;
import com.example.demo.entity.Recommandation;
import com.example.demo.entity.User;
import com.example.demo.entity.UserAnswer;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.enums.RecommandationType;
import com.example.demo.repository.RecommandationRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * LLMRecommendationService — Ollama (local) 100% dynamique.
 * Migration depuis OpenRouter vers Ollama local.
 */
@Service
public class LLMRecommendationService {

    private static final String UNSPLASH_URL =
        "https://api.unsplash.com/search/photos?per_page=1&orientation=landscape&query=";

    @Value("${unsplash.access.key:}")
    private String unsplashAccessKey;

    @Value("${ollama.api.url:http://172.28.0.88:11434}")
    private String ollamaBaseUrl;

    @Value("${ollama.model:qwen3.5:4b}")
    private String ollamaModel;
    @Value("${openwebui.api.key:}")
    private String openWebuiApiKey;

    private final RecommandationRepository recommandationRepo;
    private final UserRepository           userRepository;
    private final UserAnswerRepository     userAnswerRepository;
    private final ObjectMapper             objectMapper = new ObjectMapper();
    private final HttpClient               httpClient   = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(30)).build();

    public LLMRecommendationService(
            RecommandationRepository recommandationRepo,
            UserRepository userRepository,
            UserAnswerRepository userAnswerRepository) {
        this.recommandationRepo   = recommandationRepo;
        this.userRepository       = userRepository;
        this.userAnswerRepository = userAnswerRepository;
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PUBLIC METHODS
    // ═══════════════════════════════════════════════════════════════════════

    @Transactional
    public Map<String, Object> generateAndSave(LLMGenerateRequest req) {
        if (req.userId == null || req.answers == null || req.answers.isEmpty())
            return errorResponse("Payload invalide : userId et answers obligatoires");

        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return errorResponse("Utilisateur introuvable : " + req.userId);

        if (req.level != null && !req.level.isBlank()) {
            String niveauKey = req.level.toUpperCase().trim();
            if (recommandationRepo.existsByUserIdAndNiveau(user.getId(), niveauKey)) {
                List<Recommandation> existing =
                        recommandationRepo.findLatestByUserIdAndNiveau(user.getId(), niveauKey);
                if (!existing.isEmpty()) {
                    System.out.println("[Ollama] ✅ Reco existante réutilisée userId=" + req.userId + " niveau=" + niveauKey);
                    return toResponseMap(existing.get(0));
                }
            }
        }

        List<LLMGenerateRequest.AnswerDetail> errors = req.answers.stream()
                .filter(a -> !a.isCorrect).collect(Collectors.toList());

        if (errors.isEmpty()) {
            Map<String, Object> perfect = buildPerfectResponse(req);
            saveToDb(user, req, 1, perfect, true, false);
            return perfect;
        }

        Map<String, Object> result = callOllama(req, errors);
        if (!result.containsKey("ollamaError")) saveToDb(user, req, 1, result, false, true);
        return result;
    }

    @Transactional
    public Map<String, Object> generateForLevel(LevelRecommendationRequest req) {
        if (req.userId == null || req.level == null || req.role == null)
            return errorResponse("Payload invalide : userId, level et role obligatoires");

        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return errorResponse("Utilisateur introuvable : " + req.userId);

        String niveauKey = req.level.toUpperCase().trim();

        if (recommandationRepo.existsByUserIdAndNiveau(user.getId(), niveauKey)) {
            List<Recommandation> existing =
                    recommandationRepo.findLatestByUserIdAndNiveau(user.getId(), niveauKey);
            if (!existing.isEmpty()) {
                System.out.println("[Ollama] ✅ Reco existante réutilisée userId=" + req.userId + " niveau=" + niveauKey);
                return toResponseMap(existing.get(0));
            }
        }

        Niveau niveau = resolveNiveau(niveauKey);
        String roleNorm = req.role.toUpperCase().trim();
        if ("PRO".equals(roleNorm)) roleNorm = "PROFESSIONNEL";
        Profil profil = resolveProfil(roleNorm);

        if (niveau == null || profil == null)
            return errorResponse("Niveau ou rôle invalide : " + req.level + " / " + req.role);

        List<UserAnswer> allAnswers =
                userAnswerRepository.findByUserIdAndNiveauAndProfil(req.userId, niveau, profil);

        if (allAnswers.isEmpty())
            return errorResponse("Aucune réponse trouvée pour ce niveau. Assurez-vous d'avoir complété au moins un quiz.");

        long correct = allAnswers.stream().filter(ua -> Boolean.TRUE.equals(ua.getIsCorrect())).count();
        int score = (int) correct, total = allAnswers.size();
        List<UserAnswer> wrong = allAnswers.stream()
                .filter(ua -> Boolean.FALSE.equals(ua.getIsCorrect())).collect(Collectors.toList());

        LevelRecommendationRequest normalizedReq = new LevelRecommendationRequest();
        normalizedReq.userId      = req.userId;
        normalizedReq.role        = roleNorm;
        normalizedReq.level       = niveauKey;
        normalizedReq.quizAttempt = 1;

        LLMGenerateRequest internalReq = buildInternalRequest(normalizedReq, score, total, allAnswers);

        if (wrong.isEmpty()) {
            Map<String, Object> perfect = buildPerfectResponse(internalReq);
            saveToDb(user, internalReq, 1, perfect, true, false);
            return perfect;
        }

        List<LLMGenerateRequest.AnswerDetail> errorDetails = toAnswerDetails(wrong);
        Map<String, Object> result = callOllamaForLevel(internalReq, errorDetails, normalizedReq);

        if (!result.containsKey("ollamaError")) {
            result = enrichOllamaResources(result, internalReq, errorDetails);
            enrichCorrectionsWithImages(result, errorDetails);
            saveToDb(user, internalReq, 1, result, false, true);
        }

        return result;
    }

    @Transactional
    public void savePregenerated(LLMGenerateRequest req, Map<String, Object> result) {
        if (req.userId == null) return;
        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return;
        saveToDb(user, req, 1, result, false, true);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // APPELS OLLAMA
    // ═══════════════════════════════════════════════════════════════════════

    /**
     * Appel principal Ollama — avec retry sur prompt strict si JSON invalide.
     */
    private Map<String, Object> callOllama(
            LLMGenerateRequest req, List<LLMGenerateRequest.AnswerDetail> errors) {
        try {
            // Tentative 1 : prompt normal
            String raw = callOllamaAPI(buildPrompt(req, errors));
            Map<String, Object> result = parseLLMJson(raw, req, errors);
            if (result != null) {
                enrichCorrectionsWithImages(result, errors);
                System.out.println("[Ollama] ✅ Succès tentative 1");
                return result;
            }
            System.err.println("[Ollama] JSON invalide tentative 1, retry avec prompt strict...");

            // Tentative 2 : prompt strict
            String raw2 = callOllamaAPI(buildStrictPrompt(req, errors));
            Map<String, Object> result2 = parseLLMJson(raw2, req, errors);
            if (result2 != null) {
                enrichCorrectionsWithImages(result2, errors);
                System.out.println("[Ollama] ✅ Succès tentative 2");
                return result2;
            }

            return ollamaUnavailableResponse(req, "JSON invalide après 2 tentatives");

        } catch (Exception e) {
            System.err.println("[Ollama] ❌ Erreur : " + e.getMessage());
            return ollamaUnavailableResponse(req, e.getMessage());
        }
    }

    /**
     * Appel Ollama pour recommandation de niveau complet.
     */
    private Map<String, Object> callOllamaForLevel(
            LLMGenerateRequest req, List<LLMGenerateRequest.AnswerDetail> errors,
            LevelRecommendationRequest levelReq) {
        try {
            // Tentative 1 : prompt niveau
            String raw = callOllamaAPI(buildLevelPrompt(levelReq, req.score, req.total, errors));
            Map<String, Object> result = parseLLMJson(raw, req, errors);
            if (result != null) {
                System.out.println("[Ollama/niveau] ✅ Succès tentative 1");
                return result;
            }
            System.err.println("[Ollama/niveau] JSON invalide tentative 1, retry...");

            // Tentative 2 : prompt strict
            String raw2 = callOllamaAPI(buildStrictPrompt(req, errors));
            Map<String, Object> result2 = parseLLMJson(raw2, req, errors);
            if (result2 != null) {
                System.out.println("[Ollama/niveau] ✅ Succès tentative 2");
                return result2;
            }

            return ollamaUnavailableResponse(req, "JSON invalide après 2 tentatives");

        } catch (Exception e) {
            System.err.println("[Ollama/niveau] ❌ Erreur : " + e.getMessage());
            return ollamaUnavailableResponse(req, e.getMessage());
        }
    }

    // ═══════════════════════════════════════════════════════════════════════
    // APPEL HTTP BAS NIVEAU — OLLAMA
    // ═══════════════════════════════════════════════════════════════════════

    /**
     * Appel HTTP direct à l'API Ollama /api/chat.
     * Format Ollama : { model, messages: [{role, content}], stream: false }
     * Réponse       : { message: { role, content }, ... }
     */
    private String callOllamaAPI(String prompt) throws Exception {
    Map<String, Object> message = new LinkedHashMap<>();
    message.put("role", "user");
    message.put("content", "bonjour");  // ← fixé à "bonjour" pour tester

    Map<String, Object> body = new LinkedHashMap<>();
    body.put("model", ollamaModel);
    body.put("messages",List.of(message));
    //body.put("stream", false);

    String jsonBody = objectMapper.writeValueAsString(body);
        System.out.println("Request JSON to Ollama: " + jsonBody);
    HttpRequest request = HttpRequest.newBuilder()
            .uri(URI.create(ollamaBaseUrl))
            .header("Content-Type", "application/json")
            .header("Authorization", "Bearer " + openWebuiApiKey)
            .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
            .timeout(Duration.ofSeconds(400))
            .build();

    HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

    System.out.println("STATUS : " + response.statusCode());
    System.out.println("BODY   : " + response.body());

    if (response.statusCode() != 200)
        throw new RuntimeException("Erreur " + response.statusCode() + " → " + response.body());

    Map<?, ?> resp = objectMapper.readValue(response.body(), Map.class);
    Map<?, ?> msg  = (Map<?, ?>) resp.get("message");

    if (msg != null && msg.get("content") != null)
        return msg.get("content").toString();

    throw new RuntimeException("Réponse vide : " + response.body());
}

    // ═══════════════════════════════════════════════════════════════════════
    // ENRICHISSEMENT RESSOURCES
    // ═══════════════════════════════════════════════════════════════════════

    private Map<String, Object> enrichOllamaResources(
            Map<String, Object> base, LLMGenerateRequest req,
            List<LLMGenerateRequest.AnswerDetail> errors) {
        try {
            String raw = callOllamaAPI(buildResourceEnrichmentPrompt(req, errors, base));
            Map<String, Object> extra = parseResourceJson(raw);
            if (extra == null || extra.isEmpty()) return base;
            base.put("resources", mergeResources(base.get("resources"), extra.getOrDefault("resources", List.of())));
            String expl = (String) extra.getOrDefault("resourcesExplanation", "");
            if (expl != null && !expl.isBlank()) base.put("resourcesExplanation", expl);
        } catch (Exception e) {
            System.err.println("[Ollama/enrichissement] Erreur : " + e.getMessage());
        }
        return base;
    }

    private String buildResourceEnrichmentPrompt(LLMGenerateRequest req,
            List<LLMGenerateRequest.AnswerDetail> errors, Map<String, Object> base) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        StringBuilder sb = new StringBuilder();
        sb.append("Tu es un expert en cybersécurité et pédagogie.\n");
        sb.append("Profil : ").append(isChild ? "Enfant (8-15 ans)" : "Professionnel").append("\n");
        sb.append("Niveau : ").append(req.level).append(" | Score : ").append(req.score).append("/").append(req.total).append("\n\n");
        sb.append("Questions ratées :\n");
        for (int i = 0; i < errors.size(); i++) {
            LLMGenerateRequest.AnswerDetail a = errors.get(i);
            sb.append(i + 1).append(". ").append(a.question).append("\n");
            sb.append("   Réponse : ").append(a.userAnswer).append(" | Correcte : ").append(a.correctAnswer).append("\n");
            if (a.competenceTag != null && !a.competenceTag.isBlank())
                sb.append("   Thème : ").append(a.competenceTag).append("\n");
        }
        sb.append("\nRessources déjà proposées : ").append(base.getOrDefault("resources", List.of())).append("\n\n");
        sb.append("Propose 2 à 4 ressources supplémentaires réelles et ciblées.\n");
        if (isChild) sb.append("Ressources ludiques pour 8-15 ans (Micode, Cyberini, Underscore_).\n");
        else         sb.append("Ressources techniques (ANSSI, OWASP, CNIL, NIST, NetworkChuck, HackerSploit).\n");
        sb.append("Retourne UNIQUEMENT ce JSON valide :\n");
        sb.append("{ \"resources\": [{ \"title\": \"...\", \"type\": \"article|video|cours\", \"description\": \"...\", \"url\": \"...\", \"videoId\": \"...\", \"emoji\": \"...\" }], \"resourcesExplanation\": \"...\" }");
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseResourceJson(String raw) {
        String json = raw.trim().replaceAll("(?s)```json\\s*", "").replaceAll("```", "").trim();
        int start = json.indexOf('{'), end = json.lastIndexOf('}');
        if (start >= 0 && end > start) json = json.substring(start, end + 1);
        try { return objectMapper.readValue(json, new TypeReference<Map<String, Object>>() {}); }
        catch (Exception e) { return null; }
    }

    @SuppressWarnings("unchecked")
    private List<Map<String, Object>> mergeResources(Object existingObj, Object extraObj) {
        List<Map<String, Object>> merged = new ArrayList<>();
        if (existingObj instanceof List<?>) {
            for (Object item : (List<?>) existingObj)
                if (item instanceof Map<?, ?>) merged.add((Map<String, Object>) item);
        }
        if (extraObj instanceof List<?>) {
            for (Object item : (List<?>) extraObj) {
                if (!(item instanceof Map<?, ?>)) continue;
                Map<String, Object> candidate = (Map<String, Object>) item;
                String url   = Optional.ofNullable(candidate.get("url")).map(Object::toString).orElse("").trim();
                String title = Optional.ofNullable(candidate.get("title")).map(Object::toString).orElse("").trim();
                boolean dup  = merged.stream().anyMatch(e -> {
                    String eu = Optional.ofNullable(e.get("url")).map(Object::toString).orElse("").trim();
                    String et = Optional.ofNullable(e.get("title")).map(Object::toString).orElse("").trim();
                    return (!url.isBlank() && eu.equalsIgnoreCase(url)) || (!title.isBlank() && et.equalsIgnoreCase(title));
                });
                if (!dup) merged.add(candidate);
            }
        }
        return merged;
    }

    // ═══════════════════════════════════════════════════════════════════════
    // IMAGES UNSPLASH
    // ═══════════════════════════════════════════════════════════════════════

    @SuppressWarnings("unchecked")
    private void enrichCorrectionsWithImages(Map<String, Object> result, List<LLMGenerateRequest.AnswerDetail> errors) {
        try {
            List<Map<String, Object>> corrections = (List<Map<String, Object>>) result.get("corrections");
            if (corrections == null || corrections.isEmpty()) return;
            for (int i = 0; i < corrections.size(); i++) {
                Map<String, Object> corr = corrections.get(i);
                String tag = (i < errors.size() && errors.get(i).competenceTag != null)
                        ? errors.get(i).competenceTag
                        : (String) corr.getOrDefault("question", "cybersecurity");
                corr.put("courseImageUrl",   fetchUnsplashImage(tag));
                corr.put("courseImageQuery", tag);
            }
        } catch (Exception e) {
            System.err.println("[Images] Erreur : " + e.getMessage());
        }
    }

    private String fetchUnsplashImage(String query) {
        String cleanQuery = sanitizeQuery(query);
        if (unsplashAccessKey == null || unsplashAccessKey.isBlank() || "YOUR_UNSPLASH_ACCESS_KEY".equals(unsplashAccessKey))
            return buildFallbackImageUrl(cleanQuery);
        try {
            String url = UNSPLASH_URL + java.net.URLEncoder.encode(cleanQuery + " cybersecurity", java.nio.charset.StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder().uri(URI.create(url))
                    .header("Authorization", "Client-ID " + unsplashAccessKey).GET().timeout(Duration.ofSeconds(10)).build();
            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() == 200) {
                Map<?, ?> r = objectMapper.readValue(resp.body(), Map.class);
                List<?> results = (List<?>) r.get("results");
                if (results != null && !results.isEmpty()) {
                    Map<?, ?> urls = (Map<?, ?>) ((Map<?, ?>) results.get(0)).get("urls");
                    if (urls != null && urls.get("regular") != null) return urls.get("regular").toString();
                }
            }
        } catch (Exception e) { System.err.println("[Unsplash] Erreur : " + e.getMessage()); }
        return buildFallbackImageUrl(cleanQuery);
    }

    private String buildFallbackImageUrl(String query) {
        String lq = query.toLowerCase();
        if (lq.contains("phishing") || lq.contains("email"))
            return "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80";
        if (lq.contains("mot de passe") || lq.contains("password") || lq.contains("authentif"))
            return "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=600&q=80";
        if (lq.contains("réseau") || lq.contains("network") || lq.contains("firewall"))
            return "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=600&q=80";
        if (lq.contains("malware") || lq.contains("virus") || lq.contains("ransomware"))
            return "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80";
        if (lq.contains("chiffr") || lq.contains("encrypt") || lq.contains("cryptograph"))
            return "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=600&q=80";
        if (lq.contains("social") || lq.contains("ingénier"))
            return "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=600&q=80";
        if (lq.contains("wifi") || lq.contains("wireless"))
            return "https://images.unsplash.com/photo-1516321497487-e288fb19713f?w=600&q=80";
        if (lq.contains("données") || lq.contains("data") || lq.contains("rgpd"))
            return "https://images.unsplash.com/photo-1496368077930-c1e31b4e5b44?w=600&q=80";
        if (lq.contains("sauvegarde") || lq.contains("backup"))
            return "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80";
        if (lq.contains("mise à jour") || lq.contains("update") || lq.contains("patch"))
            return "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600&q=80";
        return "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80";
    }

    private String sanitizeQuery(String raw) {
        if (raw == null) return "cybersecurity";
        return raw.replaceAll("[^a-zA-ZÀ-ÿ0-9 ]", " ").trim();
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PROMPTS
    // ═══════════════════════════════════════════════════════════════════════

    private String buildPrompt(LLMGenerateRequest req, List<LLMGenerateRequest.AnswerDetail> errors) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        int pct = req.total > 0 ? (int) Math.round((double) req.score / req.total * 100) : 0;
        StringBuilder sb = new StringBuilder();
        sb.append("Tu es un expert en cybersécurité et pédagogie.\n\n");
        sb.append("=== CONTEXTE ===\n");
        sb.append("Profil : ").append(isChild ? "Enfant (8-15 ans)" : "Professionnel").append("\n");
        sb.append("Niveau : ").append(req.level).append("\n");
        sb.append("Score  : ").append(req.score).append("/").append(req.total).append(" (").append(pct).append("%)\n");
        sb.append("Erreurs: ").append(errors.size()).append("\n\n");
        sb.append("=== RÈGLES ===\n");
        sb.append("- JAMAIS d'ID numérique, de JSON interne ou de donnée technique brute.\n");
        sb.append("- Chaque correction : expliquer POURQUOI c'est faux + comment mémoriser.\n");
        if (isChild) sb.append("- Langage simple, emojis, exemples du quotidien, ton encourageant.\n");
        else         sb.append("- Ton professionnel, précis, références ANSSI/NIST/ISO si pertinent.\n");
        sb.append("\n=== QUESTIONS RATÉES ===\n");
        for (int i = 0; i < errors.size(); i++) {
            LLMGenerateRequest.AnswerDetail a = errors.get(i);
            sb.append(i + 1).append(". Question           : ").append(a.question).append("\n");
            sb.append("   Réponse utilisateur : ").append(a.userAnswer).append("\n");
            sb.append("   Bonne réponse       : ").append(a.correctAnswer).append("\n");
            if (a.competenceTag != null && !a.competenceTag.isBlank())
                sb.append("   Thème               : ").append(a.competenceTag).append("\n");
            sb.append("\n");
        }
        appendJsonSchema(sb, isChild);
        return sb.toString();
    }

    private String buildLevelPrompt(LevelRecommendationRequest req, int score, int total,
            List<LLMGenerateRequest.AnswerDetail> errors) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        int pct = total > 0 ? (int) Math.round((double) score / total * 100) : 0;
        Map<String, Long> competenceFreq = errors.stream()
                .filter(a -> a.competenceTag != null && !a.competenceTag.isBlank())
                .collect(Collectors.groupingBy(a -> a.competenceTag, Collectors.counting()));
        StringBuilder sb = new StringBuilder();
        sb.append("Tu es un expert en cybersécurité et pédagogie.\n\n");
        sb.append("=== ANALYSE NIVEAU COMPLET ===\n");
        sb.append("Profil : ").append(isChild ? "Enfant (8-15 ans)" : "Professionnel").append("\n");
        sb.append("Niveau : ").append(req.level).append("\n");
        sb.append("Score global : ").append(score).append("/").append(total).append(" (").append(pct).append("%)\n\n");
        if (!competenceFreq.isEmpty()) {
            sb.append("=== COMPÉTENCES LES PLUS EN DIFFICULTÉ ===\n");
            competenceFreq.entrySet().stream()
                    .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                    .forEach(e -> sb.append("  - ").append(e.getKey()).append(" (").append(e.getValue()).append(" erreur(s))\n"));
            sb.append("\n");
        }
        sb.append("=== TOUTES LES QUESTIONS RATÉES (sessions + quiz final) ===\n");
        for (int i = 0; i < errors.size(); i++) {
            LLMGenerateRequest.AnswerDetail a = errors.get(i);
            sb.append(i + 1).append(". ").append(a.question).append("\n");
            sb.append("   Réponse donnée : ").append(a.userAnswer).append("\n");
            sb.append("   Bonne réponse  : ").append(a.correctAnswer).append("\n");
            if (a.competenceTag != null && !a.competenceTag.isBlank())
                sb.append("   Thème          : ").append(a.competenceTag).append("\n");
            sb.append("\n");
        }
        sb.append("=== RÈGLES ===\n");
        sb.append("- Identifie les PATTERNS d'erreurs récurrents sur tout le niveau.\n");
        sb.append("- Propose un plan de progression cohérent sur les lacunes identifiées.\n");
        if (isChild) sb.append("- Langage simple, emojis, ton encourageant.\n");
        else         sb.append("- Ton professionnel, précis, références ANSSI/NIST/ISO.\n");
        sb.append("\n");
        appendJsonSchema(sb, isChild);
        return sb.toString();
    }

    private String buildStrictPrompt(LLMGenerateRequest req, List<LLMGenerateRequest.AnswerDetail> errors) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        int pct = req.total > 0 ? (int) Math.round((double) req.score / req.total * 100) : 0;
        StringBuilder sb = new StringBuilder();
        sb.append("Expert cybersécurité. Réponds UNIQUEMENT en JSON valide sans texte avant ou après.\n\n");
        sb.append("Profil:").append(isChild ? "enfant" : "pro")
          .append(" Niveau:").append(req.level)
          .append(" Score:").append(req.score).append("/").append(req.total).append("(").append(pct).append("%)\n\n");
        sb.append("Questions ratées :\n");
        for (int i = 0; i < errors.size(); i++) {
            LLMGenerateRequest.AnswerDetail a = errors.get(i);
            sb.append(i + 1).append(") ").append(a.question)
              .append(" | Répondu: ").append(a.userAnswer)
              .append(" | Correct: ").append(a.correctAnswer).append("\n");
        }
        sb.append("\n");
        appendJsonSchema(sb, isChild);
        return sb.toString();
    }

    private void appendJsonSchema(StringBuilder sb, boolean isChild) {
        sb.append("Retourne STRICTEMENT ce JSON (sans markdown, sans commentaires) :\n");
        sb.append("{\n");
        sb.append("  \"globalAnalysis\": \"Analyse personnalisée 2-3 phrases\",\n");
        sb.append("  \"weakPoints\": [\"thème faible 1\", \"thème faible 2\"],\n");
        sb.append("  \"corrections\": [\n");
        sb.append("    {\n");
        sb.append("      \"question\": \"Texte complet de la question\",\n");
        sb.append("      \"error\": \"Ce que l'utilisateur a répondu et pourquoi c'est incorrect\",\n");
        sb.append("      \"explanation\": \"Explication pédagogique claire de la bonne réponse\",\n");
        sb.append("      \"tip\": \"Conseil concret pour mémoriser et éviter cette erreur\",\n");
        sb.append("      \"courseTitle\": \"Titre court du cours à revoir\",\n");
        sb.append("      \"courseDescription\": \"Description courte du cours (1-2 phrases)\",\n");
        sb.append("      \"courseImageQuery\": \"Mot-clé anglais pour image illustrative\"\n");
        sb.append("    }\n");
        sb.append("  ],\n");
        sb.append("  \"improvements\": [\"Conseil personnalisé 1\", \"Conseil 2\", \"Conseil 3\"],\n");
        sb.append("  \"resources\": [\n");
        sb.append("    { \"title\": \"...\", \"type\": \"video\", \"description\": \"...\", \"url\": \"https://www.youtube.com/watch?v=ID_REEL\", \"videoId\": \"ID_11_CHARS\", \"emoji\": \"🎬\" },\n");
        sb.append("    { \"title\": \"...\", \"type\": \"article\", \"description\": \"...\", \"url\": \"https://url-reelle.com\", \"videoId\": null, \"emoji\": \"📄\" }\n");
        sb.append("  ],\n");
        sb.append("  \"resourcesExplanation\": \"Pourquoi ces ressources aident cet utilisateur\",\n");
        sb.append("  \"encouragement\": \"Message motivant basé sur le score réel\"\n");
        sb.append("}\n\n");
        if (isChild) sb.append("Chaînes YouTube pour enfants : Micode, Cyberini, Underscore_.\n");
        else         sb.append("Chaînes YouTube pro : NetworkChuck, HackerSploit, IppSec, John Hammond.\nSources : ANSSI, OWASP, CNIL, NIST.\n");
        sb.append("videoId : vrai ID YouTube 11 caractères. Si incertain → videoId=null.\n");
    }

    // ═══════════════════════════════════════════════════════════════════════
    // PARSING JSON
    // ═══════════════════════════════════════════════════════════════════════

    @SuppressWarnings("unchecked")
    private Map<String, Object> parseLLMJson(String raw, LLMGenerateRequest req,
                                              List<LLMGenerateRequest.AnswerDetail> errors) {
        if (raw == null || raw.isBlank()) return null;
        String json = raw.trim().replaceAll("(?s)```json\\s*", "").replaceAll("(?s)```\\s*", "").trim();
        int start = json.indexOf('{'), end = json.lastIndexOf('}');
        if (start >= 0 && end > start) json = json.substring(start, end + 1);
        Map<String, Object> llm;
        try {
            llm = objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            System.err.println("[Ollama] JSON invalide : " + e.getMessage());
            return null;
        }
        int pct = req.total > 0 ? (int) Math.round((double) req.score / req.total * 100) : 0;
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("hasRecommendations",  true);
        result.put("isPerfectScore",       false);
        result.put("score",                req.score);
        result.put("total",                req.total);
        result.put("scorePercent",         pct);
        result.put("userRole",             req.role);
        result.put("niveau",               req.level);
        result.put("errorsCount",          errors.size());
        result.put("generatedByLLM",       true);
        result.put("globalAnalysis",       llm.getOrDefault("globalAnalysis",       ""));
        result.put("weakPoints",           llm.getOrDefault("weakPoints",           List.of()));
        result.put("corrections",          llm.getOrDefault("corrections",          List.of()));
        result.put("improvements",         llm.getOrDefault("improvements",         List.of()));
        result.put("resources",            llm.getOrDefault("resources",            List.of()));
        result.put("resourcesExplanation", llm.getOrDefault("resourcesExplanation", ""));
        result.put("encouragement",        llm.getOrDefault("encouragement",        ""));
        return result;
    }

    // ═══════════════════════════════════════════════════════════════════════
    // UserAnswer → AnswerDetail
    // ═══════════════════════════════════════════════════════════════════════

    private List<LLMGenerateRequest.AnswerDetail> toAnswerDetails(List<UserAnswer> answers) {
        return answers.stream().map(ua -> {
            LLMGenerateRequest.AnswerDetail detail = new LLMGenerateRequest.AnswerDetail();
            if (ua.getQuestion() != null) {
                detail.question      = ua.getQuestion().getQuestionText();
                detail.competenceTag = ua.getQuestion().getCompetenceTag() != null
                        ? ua.getQuestion().getCompetenceTag() : ua.getCompetenceType();
                if (ua.getQuestion().getOptions() != null) {
                    detail.correctAnswer = ua.getQuestion().getOptions().stream()
                            .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                            .map(o -> o.getOptionText()).findFirst().orElse("N/A");
                    if (ua.getSelectedOption() != null) {
                        String sel = ua.getSelectedOption().trim();
                        detail.userAnswer = ua.getQuestion().getOptions().stream()
                                .filter(o -> (o.getId() != null && o.getId().toString().equals(sel))
                                        || sel.equalsIgnoreCase(o.getOptionText()))
                                .map(o -> o.getOptionText()).findFirst().orElse(sel);
                    } else { detail.userAnswer = "—"; }
                } else {
                    detail.userAnswer = ua.getSelectedOption() != null ? ua.getSelectedOption() : "—";
                }
            } else {
                detail.userAnswer = ua.getSelectedOption() != null ? ua.getSelectedOption() : "—";
            }
            detail.isCorrect = Boolean.TRUE.equals(ua.getIsCorrect());
            return detail;
        }).collect(Collectors.toList());
    }

    // ═══════════════════════════════════════════════════════════════════════
    // BDD — SAUVEGARDE
    // ═══════════════════════════════════════════════════════════════════════

    private void saveToDb(User user, LLMGenerateRequest req, int attempt,
                          Map<String, Object> result, boolean isPerfect, boolean byLlm) {
        try {
            String niveauKey = req.level != null ? req.level.toUpperCase() : null;
            if (niveauKey != null && recommandationRepo.existsByUserIdAndNiveau(user.getId(), niveauKey)) {
                System.out.println("[LLMRecommendationService] ⏭️ Sauvegarde ignorée : reco déjà en BDD userId=" + user.getId() + " niveau=" + niveauKey);
                return;
            }
            Recommandation reco = new Recommandation();
            reco.setUser(user);
            reco.setType(RecommandationType.AI);
            reco.setContent(isPerfect ? "Score parfait." : truncate((String) result.getOrDefault("globalAnalysis", ""), 500));
            reco.setNiveau(niveauKey);
            reco.setQuizAttempt(1);
            reco.setGlobalAnalysis((String) result.getOrDefault("globalAnalysis", ""));
            reco.setWeakPoints(toJson(result.get("weakPoints")));
            reco.setCorrections(toJson(result.get("corrections")));
            reco.setImprovements(toJson(result.get("improvements")));
            reco.setResources(toJson(result.get("resources")));
            reco.setResourcesExplanation((String) result.getOrDefault("resourcesExplanation", ""));
            reco.setEncouragement((String) result.getOrDefault("encouragement", ""));
            reco.setScoreValue(req.score);
            reco.setScoreTotal(req.total);
            reco.setIsPerfect(isPerfect);
            reco.setGeneratedAt(LocalDateTime.now());
            reco.setGeneratedByLlm(byLlm);
            recommandationRepo.save(reco);
            System.out.println("[LLMRecommendationService] 💾 Sauvegardé : userId=" + user.getId() + " niveau=" + niveauKey);
        } catch (Exception e) {
            System.err.println("[LLMRecommendationService] Erreur BDD saveToDb : " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> toResponseMap(Recommandation r) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("hasRecommendations",  !Boolean.TRUE.equals(r.getIsPerfect()));
        dto.put("isPerfectScore",       Boolean.TRUE.equals(r.getIsPerfect()));
        dto.put("score",                r.getScoreValue() != null ? r.getScoreValue() : 0);
        dto.put("total",                r.getScoreTotal() != null ? r.getScoreTotal() : 0);
        dto.put("scorePercent",         computePct(r.getScoreValue(), r.getScoreTotal()));
        dto.put("niveau",               r.getNiveau());
        dto.put("generatedByLLM",       Boolean.TRUE.equals(r.getGeneratedByLlm()));
        dto.put("globalAnalysis",       r.getGlobalAnalysis() != null ? r.getGlobalAnalysis() : "");
        dto.put("encouragement",        r.getEncouragement() != null ? r.getEncouragement() : "");
        dto.put("weakPoints",           parseJsonList(r.getWeakPoints()));
        dto.put("corrections",          parseJsonList(r.getCorrections()));
        dto.put("improvements",         parseJsonList(r.getImprovements()));
        dto.put("resources",            parseJsonList(r.getResources()));
        dto.put("resourcesExplanation", r.getResourcesExplanation() != null ? r.getResourcesExplanation() : "");
        dto.put("errorsCount",          parseJsonList(r.getCorrections()).size());
        if (Boolean.TRUE.equals(r.getIsPerfect()))
            dto.put("message", "Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.");
        return dto;
    }

    // ═══════════════════════════════════════════════════════════════════════
    // RÉPONSES FIXES
    // ═══════════════════════════════════════════════════════════════════════

    private Map<String, Object> buildPerfectResponse(LLMGenerateRequest req) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("hasRecommendations",  false);
        r.put("isPerfectScore",       true);
        r.put("score",                req.score);
        r.put("total",                req.total);
        r.put("scorePercent",         100);
        r.put("userRole",             req.role);
        r.put("niveau",               req.level);
        r.put("resourcesExplanation", "");
        r.put("message", isChild
                ? "🌟 Incroyable ! Tu as tout bon ! Tu peux passer au niveau suivant !"
                : "Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.");
        return r;
    }

    private Map<String, Object> ollamaUnavailableResponse(LLMGenerateRequest req, String errMsg) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        int pct = req.total > 0 ? (int) Math.round((double) req.score / req.total * 100) : 0;
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("ollamaError",        true);
        r.put("hasRecommendations", false);
        r.put("score",              req.score);
        r.put("total",              req.total);
        r.put("scorePercent",       pct);
        r.put("userRole",           req.role);
        r.put("niveau",             req.level);
        r.put("errorMessage", isChild
                ? "😕 Le robot IA est momentanément occupé. Réessaie dans quelques instants !"
                : "Le service IA est temporairement indisponible. Veuillez réessayer.");
        r.put("technicalError", errMsg);
        return r;
    }

    private Map<String, Object> errorResponse(String msg) {
        return Map.of("error", msg, "hasRecommendations", false);
    }

    // ═══════════════════════════════════════════════════════════════════════
    // HELPERS
    // ═══════════════════════════════════════════════════════════════════════

    private LLMGenerateRequest buildInternalRequest(LevelRecommendationRequest req,
                                                     int score, int total, List<UserAnswer> allAnswers) {
        LLMGenerateRequest internal = new LLMGenerateRequest();
        internal.userId      = req.userId;
        internal.role        = req.role;
        internal.level       = req.level;
        internal.score       = score;
        internal.total       = total;
        internal.quizAttempt = req.quizAttempt;
        internal.answers     = toAnswerDetails(allAnswers);
        return internal;
    }

    private Niveau resolveNiveau(String level) {
        if (level == null) return null;
        try { return Niveau.valueOf(level.toUpperCase()); }
        catch (IllegalArgumentException e) { return null; }
    }

    private Profil resolveProfil(String role) {
        if (role == null) return null;
        String r = role.toUpperCase().trim();
        if ("ENFANT".equals(r))        return Profil.ENFANT;
        if ("PROFESSIONNEL".equals(r)) return Profil.PROFESSIONNEL;
        if ("PRO".equals(r))           return Profil.PROFESSIONNEL;
        try { return Profil.valueOf(r); }
        catch (IllegalArgumentException e) { return null; }
    }

    private int computePct(Integer value, Integer total) {
        if (value == null || total == null || total == 0) return 0;
        return (int) Math.round((double) value / total * 100);
    }

    @SuppressWarnings("unchecked")
    private List<?> parseJsonList(String json) {
        if (json == null || json.isBlank()) return List.of();
        try { return objectMapper.readValue(json, List.class); }
        catch (Exception e) { return List.of(); }
    }

    private String toJson(Object obj) {
        if (obj == null) return "[]";
        try { return objectMapper.writeValueAsString(obj); }
        catch (Exception e) { return "[]"; }
    }

    private String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() > max ? s.substring(0, max) + "…" : s;
    }
}
