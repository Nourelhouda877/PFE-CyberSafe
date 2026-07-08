package com.example.demo.recommendation;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.example.demo.dto.LLMGenerateRequest;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  GroqExplanationService
 *  Responsabilité UNIQUE : générer des explications pédagogiques via Groq API
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Pour chaque mauvaise réponse de l'utilisateur, ce service demande à un
 *  LLM (modèle Groq ultra-rapide) de produire :
 *    - une explication claire de pourquoi la réponse était incorrecte
 *    - la bonne réponse avec justification pédagogique
 *    - un conseil pratique adapté au profil (enfant / professionnel)
 *
 *  Les explications sont générées dynamiquement selon :
 *    - le competenceTag de la question incorrecte
 *    - le profil de l'utilisateur (ENFANT → simple / PROFESSIONNEL → technique)
 *    - le niveau (DEBUTANT / INTERMEDIAIRE / EXPERT)
 *
 *  Modèle utilisé : llama-3.3-70b-versatile (gratuit, très rapide)
 *  API : https://api.groq.com/openai/v1/chat/completions
 *
 *  En cas d'échec API → fallback sur des explications statiques intelligentes.
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Service
public class GroqExplanationService {

    private static final Logger log = LoggerFactory.getLogger(GroqExplanationService.class);

    private static final String GROQ_URL         = "https://api.groq.com/openai/v1/chat/completions";
    private static final String DEFAULT_MODEL     = "llama-3.3-70b-versatile";
    private static final int    TIMEOUT_SECONDS   = 20;
    private static final int    MAX_ERRORS_TO_LLM = 50; // Fix: was 5, now shows ALL errors

    @Value("${groq.recommendation.api.key:${groq.api.key:}}")
    private String groqApiKey;

    @Value("${groq.recommendation.model:" + DEFAULT_MODEL + "}")
    private String groqModel;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient   httpClient   = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(TIMEOUT_SECONDS))
            .build();

    // ────────────────────────────────────────────────────────────────────
    //  POINT D'ENTRÉE PRINCIPAL — Explications des erreurs
    // ────────────────────────────────────────────────────────────────────

    /**
     * Génère des explications pédagogiques dynamiques pour chaque mauvaise réponse.
     * Les explications sont personnalisées selon le competenceTag, le profil et le niveau.
     *
     * @param errors   liste des réponses incorrectes de l'utilisateur
     * @param isChild  true = profil enfant (langage simplifié), false = professionnel
     * @param niveau   DEBUTANT / INTERMEDIAIRE / EXPERT
     * @return liste de corrections enrichies par le LLM Groq
     */
    public List<Map<String, Object>> generateExplanations(
            List<LLMGenerateRequest.AnswerDetail> errors,
            boolean isChild,
            String niveau) {

        if (errors == null || errors.isEmpty()) return List.of();

        List<LLMGenerateRequest.AnswerDetail> errorsToProcess =
                errors.size() > MAX_ERRORS_TO_LLM
                        ? errors.subList(0, MAX_ERRORS_TO_LLM)
                        : errors;

        if (isApiAvailable()) {
            try {
                List<Map<String, Object>> llmCorrections =
                        callGroq(errorsToProcess, isChild, niveau);
                if (llmCorrections != null && !llmCorrections.isEmpty()) {
                    log.info("[Groq] {} explication(s) générée(s) dynamiquement via Groq", llmCorrections.size());
                    return llmCorrections;
                }
            } catch (Exception e) {
                log.warn("[Groq] Erreur API Groq, fallback statique : {}", e.getMessage());
            }
        } else {
            log.info("[Groq] Clé API absente — fallback statique");
        }

        return buildStaticExplanations(errors, isChild);
    }

    /**
     * Génère des conseils d'amélioration personnalisés et dynamiques via Groq.
     * Les conseils sont adaptés aux competenceTags des questions ratées.
     *
     * @param weakPoints   compétences faibles détectées (issues des competenceTag)
     * @param isChild      profil utilisateur
     * @param niveau       niveau du quiz
     * @param scorePercent pourcentage de réussite
     * @return liste de conseils personnalisés générés dynamiquement
     */
    public List<String> generateImprovementAdvice(
            List<String> weakPoints,
            boolean isChild,
            String niveau,
            int scorePercent) {

        if (isApiAvailable() && weakPoints != null && !weakPoints.isEmpty()) {
            try {
                List<String> advice = callGroqForAdvice(weakPoints, isChild, niveau, scorePercent);
                if (advice != null && !advice.isEmpty()) {
                    log.info("[Groq] {} conseil(s) personnalisé(s) généré(s) dynamiquement", advice.size());
                    return advice;
                }
            } catch (Exception e) {
                log.warn("[Groq] Erreur génération conseils : {}", e.getMessage());
            }
        }

        return buildStaticAdvice(weakPoints, isChild, niveau);
    }

    // ────────────────────────────────────────────────────────────────────
    //  APPELS API GROQ
    // ────────────────────────────────────────────────────────────────────

    private List<Map<String, Object>> callGroq(
            List<LLMGenerateRequest.AnswerDetail> errors,
            boolean isChild,
            String niveau) throws Exception {

        String prompt = buildExplanationPrompt(errors, isChild, niveau);

        // Calcul dynamique des tokens selon le nombre d'erreurs
        int maxTokens = Math.min(8000, Math.max(1500, errors.size() * 300));
        ObjectNode requestBody = buildGroqRequest(
                buildSystemPrompt(isChild),
                prompt,
                maxTokens,
                0.35
        );

        HttpResponse<String> response = sendGroqRequest(requestBody);
        if (response.statusCode() != 200) {
            log.warn("[Groq] Statut HTTP {} : {}", response.statusCode(), response.body());
            return null;
        }

        return parseGroqExplanations(response.body(), errors, isChild);
    }

    private List<String> callGroqForAdvice(
            List<String> weakPoints,
            boolean isChild,
            String niveau,
            int scorePercent) throws Exception {

        String prompt = buildAdvicePrompt(weakPoints, isChild, niveau, scorePercent);

        ObjectNode requestBody = buildGroqRequest(
                buildSystemPrompt(isChild),
                prompt,
                600,
                0.5
        );

        HttpResponse<String> response = sendGroqRequest(requestBody);
        if (response.statusCode() != 200) return null;

        return parseAdviceFromResponse(response.body());
    }

    private ObjectNode buildGroqRequest(String system, String user, int maxTokens, double temperature) {
        ObjectNode requestBody = objectMapper.createObjectNode();
        requestBody.put("model", groqModel);
        requestBody.put("max_tokens", maxTokens);
        requestBody.put("temperature", temperature);

        ArrayNode messages = requestBody.putArray("messages");

        ObjectNode systemMsg = messages.addObject();
        systemMsg.put("role", "system");
        systemMsg.put("content", system);

        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        userMsg.put("content", user);

        return requestBody;
    }

    private HttpResponse<String> sendGroqRequest(ObjectNode requestBody) throws Exception {
        String requestJson = objectMapper.writeValueAsString(requestBody);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GROQ_URL))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + groqApiKey)
                .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                .timeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                .build();

        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    // ────────────────────────────────────────────────────────────────────
    //  CONSTRUCTION DES PROMPTS
    // ────────────────────────────────────────────────────────────────────

    private String buildSystemPrompt(boolean isChild) {
        if (isChild) {
            return """
                Tu es un assistant pédagogique bienveillant pour enfants sur la cybersécurité.
                Tes explications sont simples, encourageantes, sans jargon technique.
                Tu utilises des analogies de la vie quotidienne pour expliquer les concepts.
                Tu réponds toujours en français.
                Tu dois retourner uniquement du JSON valide, sans markdown ni explication supplémentaire.
                """;
        } else {
            return """
                Tu es un expert en cybersécurité qui forme des professionnels.
                Tes explications sont précises, techniques et documentées.
                Tu cites des standards (ANSSI, OWASP, NIST, ISO 27001) quand c'est pertinent.
                Tu réponds toujours en français.
                Tu dois retourner uniquement du JSON valide, sans markdown ni explication supplémentaire.
                """;
        }
    }

    /**
     * Construit le prompt d'explication en intégrant le competenceTag de chaque question.
     * Cela force le LLM à générer des explications dynamiques et contextualisées,
     * et non des réponses génériques.
     */
    private String buildExplanationPrompt(
            List<LLMGenerateRequest.AnswerDetail> errors,
            boolean isChild,
            String niveau) {

        StringBuilder sb = new StringBuilder();
        String niveauLabel = resolveNiveauLabel(niveau);

        if (isChild) {
            sb.append("Un enfant de niveau ").append(niveauLabel)
              .append(" a fait des erreurs dans un quiz de cybersécurité. ")
              .append("Génère des explications simples, encourageantes, adaptées à chaque compétence ratée.\n\n");
        } else {
            sb.append("Un professionnel de niveau ").append(niveauLabel)
              .append(" a fait des erreurs dans un quiz de cybersécurité. ")
              .append("Génère des explications techniques et pédagogiques, adaptées à chaque compétence.\n\n");
        }

        sb.append("ERREURS À EXPLIQUER (avec leur compétence associée) :\n");
        for (int i = 0; i < errors.size(); i++) {
            LLMGenerateRequest.AnswerDetail err = errors.get(i);
            sb.append("Erreur ").append(i + 1).append(" :\n");
            sb.append("  Compétence : ").append(err.competenceTag != null ? err.competenceTag : "Cybersécurité").append("\n");
            sb.append("  Question : ").append(err.question != null ? err.question : "N/A").append("\n");
            sb.append("  Réponse donnée : ").append(err.userAnswer != null ? err.userAnswer : "—").append("\n");
            sb.append("  Bonne réponse : ").append(err.correctAnswer != null ? err.correctAnswer : "N/A").append("\n\n");
        }

        sb.append("Pour chaque erreur, génère une explication SPÉCIFIQUE à la compétence indiquée.\n");
        sb.append("L'explication doit directement porter sur le concept de la compétence, pas juste sur la question.\n\n");

        sb.append("Retourne un JSON avec ce format EXACT (tableau d'objets) :\n");
        sb.append("""
            [
              {
                "question": "texte de la question",
                "userAnswer": "réponse donnée",
                "correctAnswer": "bonne réponse",
                "explanation": "explication pédagogique claire et spécifique à la compétence (2-3 phrases)",
                "tip": "conseil pratique concret pour retenir ce concept de compétence",
                "competenceTag": "tag de compétence tel que fourni"
              }
            ]
            """);
        sb.append("Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.");

        return sb.toString();
    }

    private String buildAdvicePrompt(
            List<String> weakPoints,
            boolean isChild,
            String niveau,
            int scorePercent) {

        String niveauLabel = resolveNiveauLabel(niveau);
        String profile = isChild ? "enfant" : "professionnel";

        return String.format("""
            Un %s de niveau %s en cybersécurité a obtenu %d%% à son quiz.
            Ses compétences faibles identifiées (issues des questions incorrectes) sont : %s

            Génère EXACTEMENT 4 conseils d'amélioration personnalisés, un par compétence faible si possible.
            Les conseils doivent être :
            - Concrets et actionnables (pas génériques)
            - Directement liés aux compétences listées
            - Adaptés au profil %s et au niveau %s
            - Motivants et positifs

            Retourne un JSON avec ce format EXACT :
            ["conseil 1 sur compétence X", "conseil 2 sur compétence Y", "conseil 3", "conseil 4"]

            Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.
            """,
            profile, niveauLabel, scorePercent,
            String.join(", ", weakPoints),
            profile, niveauLabel);
    }

    // ────────────────────────────────────────────────────────────────────
    //  PARSING DES RÉPONSES GROQ
    // ────────────────────────────────────────────────────────────────────

    private List<Map<String, Object>> parseGroqExplanations(
            String responseJson,
            List<LLMGenerateRequest.AnswerDetail> originalErrors,
            boolean isChild) {

        try {
            JsonNode root    = objectMapper.readTree(responseJson);
            JsonNode choices = root.path("choices");
            if (!choices.isArray() || choices.isEmpty()) return null;

            String content = choices.get(0).path("message").path("content").asText("").trim();
            content = cleanJsonResponse(content);

            JsonNode parsed = objectMapper.readTree(content);
            if (!parsed.isArray()) return null;

            List<Map<String, Object>> corrections = new ArrayList<>();
            for (int i = 0; i < parsed.size(); i++) {
                JsonNode item = parsed.get(i);
                Map<String, Object> correction = new LinkedHashMap<>();

                correction.put("question",
                        item.path("question").asText(
                                i < originalErrors.size() && originalErrors.get(i).question != null
                                        ? originalErrors.get(i).question : "Question non disponible"));

                correction.put("error",
                        "Vous avez répondu : « " + item.path("userAnswer").asText(
                                i < originalErrors.size() ? safeStr(originalErrors.get(i).userAnswer) : "—")
                        + " »");

                correction.put("explanation", item.path("explanation").asText(
                        buildFallbackExplanation(
                                i < originalErrors.size() ? originalErrors.get(i) : null, isChild)));

                correction.put("tip", item.path("tip").asText(
                        isChild ? "Révise ce point dans les cours !"
                                : "Consultez la documentation officielle sur ce sujet."));

                String tag = item.path("competenceTag").asText(
                        i < originalErrors.size() && originalErrors.get(i).competenceTag != null
                                ? originalErrors.get(i).competenceTag : "Cybersécurité");
                correction.put("courseTitle",       "Révision : " + tag);
                correction.put("courseDescription", "Approfondissez la compétence « " + tag + " » pour renforcer vos connaissances.");
                correction.put("courseImageUrl",    buildFallbackImageUrl(tag));
                correction.put("courseImageQuery",  tag);
                correction.put("generatedByLLM",    true);

                corrections.add(correction);
            }
            return corrections;

        } catch (Exception e) {
            log.warn("[Groq] Erreur parsing explications : {}", e.getMessage());
            return null;
        }
    }

    private List<String> parseAdviceFromResponse(String responseJson) {
        try {
            JsonNode root    = objectMapper.readTree(responseJson);
            JsonNode choices = root.path("choices");
            if (!choices.isArray() || choices.isEmpty()) return null;

            String content = choices.get(0).path("message").path("content").asText("").trim();
            content = cleanJsonResponse(content);

            JsonNode parsed = objectMapper.readTree(content);
            if (!parsed.isArray()) return null;

            List<String> advice = new ArrayList<>();
            for (JsonNode item : parsed) {
                String text = item.asText("").trim();
                if (!text.isBlank()) advice.add(text);
            }
            return advice.isEmpty() ? null : advice;

        } catch (Exception e) {
            log.warn("[Groq] Erreur parsing conseils : {}", e.getMessage());
            return null;
        }
    }

    // ────────────────────────────────────────────────────────────────────
    //  FALLBACKS STATIQUES
    // ────────────────────────────────────────────────────────────────────

    private List<Map<String, Object>> buildStaticExplanations(
            List<LLMGenerateRequest.AnswerDetail> errors,
            boolean isChild) {

        return errors.stream().map(e -> {
            Map<String, Object> c = new LinkedHashMap<>();
            c.put("question",    safeStr(e.question));
            c.put("error",       "Vous avez répondu : « " + safeStr(e.userAnswer) + " »");
            c.put("explanation", buildFallbackExplanation(e, isChild));
            c.put("tip",         buildFallbackTip(e, isChild));
            c.put("courseTitle",       "Révision : " + safeTag(e.competenceTag));
            c.put("courseDescription", "Révisez la compétence « " + safeTag(e.competenceTag) + " » pour consolider vos connaissances.");
            c.put("courseImageUrl",    buildFallbackImageUrl(safeTag(e.competenceTag)));
            c.put("courseImageQuery",  safeTag(e.competenceTag));
            c.put("generatedByLLM",    false);
            return c;
        }).collect(Collectors.toList());
    }

    private List<String> buildStaticAdvice(
            List<String> weakPoints,
            boolean isChild,
            String niveau) {

        String points = weakPoints != null && !weakPoints.isEmpty()
                ? String.join(", ", weakPoints.subList(0, Math.min(2, weakPoints.size())))
                : "cybersécurité";

        if (isChild) {
            return List.of(
                    "Relis les cours sur " + points + " pour bien comprendre",
                    "Refais les exercices pratiques de ton niveau pour t'entraîner",
                    "Essaie de faire 15 minutes de révision chaque jour",
                    "N'hésite pas à demander de l'aide si tu bloques sur un concept"
            );
        } else {
            return List.of(
                    "Approfondir les compétences lacunaires identifiées : " + points,
                    "Consulter les référentiels ANSSI, OWASP ou NIST sur les thèmes échoués",
                    "Pratiquer via des exercices CTF ou labs virtuels (TryHackMe, HackTheBox)",
                    "Planifier des sessions de révision régulières (30 min/jour) sur les points faibles"
            );
        }
    }

    private String buildFallbackExplanation(LLMGenerateRequest.AnswerDetail e, boolean isChild) {
        if (e == null) return isChild ? "Révise ce point dans les cours !"
                                      : "Consultez la documentation officielle.";
        String correct = e.correctAnswer != null ? e.correctAnswer : "N/A";
        String tag     = e.competenceTag  != null ? e.competenceTag : "cybersécurité";
        if (isChild) {
            return "La bonne réponse est : « " + correct + " ». Ce concept fait partie de la compétence « " + tag + " ». Relis le cours sur ce sujet pour bien comprendre !";
        } else {
            return "La réponse correcte est : « " + correct + " ». Ce point concerne la compétence « " + tag + " ». Consultez la documentation associée pour approfondir.";
        }
    }

    private String buildFallbackTip(LLMGenerateRequest.AnswerDetail e, boolean isChild) {
        if (isChild) return "Essaie de mémoriser les mots-clés importants et révise régulièrement !";
        String tag = e != null && e.competenceTag != null ? e.competenceTag : "cybersécurité";
        return "Conseil : créez une fiche de révision sur la compétence « " + tag + " ».";
    }

    // ────────────────────────────────────────────────────────────────────
    //  UTILITAIRES
    // ────────────────────────────────────────────────────────────────────

    private boolean isApiAvailable() {
        return groqApiKey != null && !groqApiKey.isBlank()
                && !groqApiKey.equals("YOUR_GROQ_API_KEY");
    }

    private String cleanJsonResponse(String content) {
        if (content.startsWith("```")) {
            content = content.replaceAll("^```(?:json)?\\n?", "").replaceAll("```$", "").trim();
        }
        return content;
    }

    private String resolveNiveauLabel(String niveau) {
        if (niveau == null) return "débutant";
        return switch (niveau.toUpperCase()) {
            case "INTERMEDIAIRE" -> "intermédiaire";
            case "EXPERT"        -> "expert";
            default              -> "débutant";
        };
    }

    private String safeStr(String s)  { return s != null ? s : "—"; }
    private String safeTag(String s)  { return s != null ? s : "Cybersécurité"; }

    private String buildFallbackImageUrl(String query) {
        String lq = query != null ? query.toLowerCase() : "";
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
        return "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80";
    }
}
