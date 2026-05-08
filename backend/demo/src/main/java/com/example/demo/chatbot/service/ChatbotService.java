package com.example.demo.chatbot.service;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.demo.chatbot.dto.ChatHistoryResponse;
import com.example.demo.chatbot.dto.ChatRequest;
import com.example.demo.chatbot.dto.ChatRequest.MessageHistory;
import com.example.demo.chatbot.dto.ChatResponse;
import com.example.demo.chatbot.entity.RagEntry;
import com.example.demo.chatbot.service.DomainClassifierService.ClassificationResult;
import com.example.demo.chatbot.service.EmbeddingService.RagMatch;
import com.example.demo.entity.ChatbotLog;
import com.example.demo.entity.User;
import com.example.demo.enums.Role;
import com.example.demo.repository.ChatbotLogRepository;
import com.example.demo.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Service
public class ChatbotService {

    private static final Logger log = LoggerFactory.getLogger(ChatbotService.class);

    private static final String GROQ_URL   = "https://api.groq.com/openai/v1/chat/completions";
    private static final String GROQ_MODEL = "llama-3.3-70b-versatile";
    private static final int    MAX_TOKENS = 900;

    @Value("${groq.api.key:}")
    private String groqApiKey;

    private final RestTemplate            restTemplate;
    private final ObjectMapper            objectMapper;
    private final ChatbotLogRepository    chatbotLogRepository;
    private final UserRepository          userRepository;
    private final DomainClassifierService domainClassifier;
    private final EmbeddingService        embeddingService;

    public ChatbotService(ChatbotLogRepository chatbotLogRepository,
                          UserRepository userRepository,
                          DomainClassifierService domainClassifier,
                          EmbeddingService embeddingService) {
        this.chatbotLogRepository = chatbotLogRepository;
        this.userRepository       = userRepository;
        this.domainClassifier     = domainClassifier;
        this.embeddingService     = embeddingService;
        this.restTemplate         = new RestTemplate();
        this.objectMapper         = new ObjectMapper();
    }

    // ── Salutations détectées côté service (avant tout appel LLM) ──
    private static final List<String> GREETING_TRIGGERS = Arrays.asList(
        "bonjour","bonsoir","salut","hello","hi","hey","coucou","yo",
        "bonj","bjr","bsr","slt","bon jour","bonne nuit","bonne soirée",
        "bonne journée","au revoir","bye","ciao","à bientôt","merci","thanks"
    );

    private boolean isGreetingOnly(String message) {
        String lower = message.toLowerCase().trim();
        // Trop long pour être juste une salutation
        if (lower.length() > 40) return false;
        // Vérifie que le message est composé UNIQUEMENT de salutations (pas un mot dans une phrase)
        return GREETING_TRIGGERS.stream().anyMatch(g -> {
            // Égalité exacte
            if (lower.equals(g)) return true;
            // Le message commence par la salutation suivie d'un séparateur
            if (lower.startsWith(g + " ") || lower.startsWith(g + "!") || lower.startsWith(g + ",") || lower.startsWith(g + ".")) {
                // Vérifier que le reste est aussi une salutation ou vide
                String rest = lower.substring(g.length()).trim().replaceAll("[!,.]", "").trim();
                if (rest.isEmpty()) return true;
                // Autoriser "bonjour cyberbot", "salut bot", etc. (max 1 mot après)
                return !rest.contains(" ") && rest.length() <= 10;
            }
            return false;
        });
    }

    private String buildGreetingReply(String userEmail) {
        Optional<User> userOpt = userEmail != null ? userRepository.findByEmail(userEmail) : Optional.empty();
        Role role = userOpt.map(User::getRole).orElse(null);

        if (Role.ENFANT.equals(role)) {
            return "👋 Salut ! Je suis CyberBot 🛡️ ! Qu'est-ce que tu veux apprendre sur la cybersécurité ? 🤩";
        } else if (Role.PROFESSIONNEL.equals(role)) {
            return "Bonjour ! Je suis CyberBot, votre assistant cybersécurité. Comment puis-je vous aider ?";
        } else {
            return "👋 Bonjour ! Je suis **CyberBot**, votre assistant cybersécurité. Posez-moi vos questions !";
        }
    }



    public ChatResponse chat(ChatRequest request, String userEmail) {
        String message = request.getMessage() == null ? "" : request.getMessage().trim();
        if (message.isBlank()) return ChatResponse.offTopic();

        // ── Salutations : réponse immédiate sans passer par le LLM ──
        if (isGreetingOnly(message)) {
            String reply = buildGreetingReply(userEmail);
            persistLog(message, reply, userEmail);
            return new ChatResponse(reply, false);
        }

        ClassificationResult classification = domainClassifier.classify(message);
        if (!classification.isCyberSecurity) {
            return ChatResponse.offTopic();
        }

        RagMatch ragMatch   = embeddingService.findBestMatch(message);
        String userProfile  = buildProfileContext(userEmail);
        String ragContext   = ragMatch != null ? buildRagContext(ragMatch) : "";
        String systemPrompt = buildSystemPrompt(userProfile, ragContext);

        try {
            String reply = callGroqLlama(message, request.getHistory(), systemPrompt);
            persistLog(message, reply, userEmail);

            ChatResponse response = new ChatResponse(reply, false);
            if (ragMatch != null) {
                response.setRagUsed(true);
                response.setRagScore(ragMatch.score);
            }
            return response;

        } catch (Exception e) {
            log.error("Groq error: {}", e.getMessage());
            return ChatResponse.errorFallback();
        }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // RÉCUPÉRER L'HISTORIQUE
    // ─────────────────────────────────────────────────────────────────────────

    public List<ChatHistoryResponse> getHistory(String userEmail) {
        return userRepository.findByEmail(userEmail)
            .map(user -> chatbotLogRepository.findTop50ByUserOrderByTimestampAsc(user)
                .stream()
                .map(log -> new ChatHistoryResponse(
                    log.getId(),
                    log.getMessage(),
                    log.getResponse(),
                    log.getTimestamp()
                ))
                .collect(Collectors.toList())
            )
            .orElse(List.of());
    }

    // ─────────────────────────────────────────────────────────────────────────
    // EFFACER L'HISTORIQUE
    // ─────────────────────────────────────────────────────────────────────────

    public void clearHistory(String userEmail) {
        userRepository.findByEmail(userEmail).ifPresent(user -> {
            List<ChatbotLog> logs = chatbotLogRepository.findTop50ByUserOrderByTimestampAsc(user);
            chatbotLogRepository.deleteAll(logs);
        });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // HELPERS PRIVÉS
    // ─────────────────────────────────────────────────────────────────────────

    private String buildProfileContext(String userEmail) {
        if (userEmail == null) return "";
        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) return "";
        Role role = userOpt.get().getRole();
        if (Role.ENFANT.equals(role)) {
            return """
                PROFIL UTILISATEUR: ENFANT
                - Utilise un langage très simple, des métaphores du quotidien et des emojis adaptés.
                - Évite tout jargon technique. Maximum 120 mots. Ton bienveillant et encourageant.
                """;
        } else if (Role.PROFESSIONNEL.equals(role)) {
            return """
                PROFIL UTILISATEUR: PROFESSIONNEL
                - Fournis des réponses techniques et précises avec le bon vocabulaire du domaine.
                - Cite les standards (NIST, OWASP, CVE, ISO 27001…) quand pertinent.
                """;
        }
        return "";
    }

    private String buildRagContext(RagMatch match) {
        RagEntry e = match.entry;
        return String.format("""
            CONTEXTE RAG (similarité=%.2f) :
            Question de référence : %s
            Réponse de référence  : %s
            ──
            Utilise ce contexte comme base principale de ta réponse.
            """, match.score, e.getQuestion(), e.getAnswer());
    }

    private String buildSystemPrompt(String profileContext, String ragContext) {
        return String.format("""
            Tu es CyberBot, un assistant expert EXCLUSIVEMENT spécialisé en cybersécurité.
            Tu réponds UNIQUEMENT aux questions relatives à la cybersécurité.
            
            IMPORTANT : Si l'utilisateur envoie une salutation (bonjour, bonsoir, salut, hello, hi, bonne nuit, au revoir, bye, merci, etc.),
            réponds toujours poliment à la salutation et invite-le à poser une question sur la cybersécurité.
            Ne réponds JAMAIS "Je suis spécialisé uniquement en cybersécurité" à une simple salutation.
            
            Si une question n'est PAS liée à la cybersécurité (et que ce n'est pas une salutation), réponds exactement :
            "Je suis spécialisé uniquement en cybersécurité."
            
            %s
            
            %s
            
            Réponds toujours en français sauf si l'utilisateur écrit dans une autre langue.
            Sois précis, pédagogique et structuré. Utilise des listes à puces si nécessaire.
            """, profileContext, ragContext);
    }

    private String callGroqLlama(String userMessage,
                                  List<MessageHistory> history,
                                  String systemPrompt) throws Exception {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            throw new IllegalStateException("GROQ_API_KEY non configuré");
        }

        ObjectNode body = objectMapper.createObjectNode();
        body.put("model",       GROQ_MODEL);
        body.put("max_tokens",  MAX_TOKENS);
        body.put("temperature", 0.4);

        ArrayNode messages = body.putArray("messages");

        ObjectNode sys = messages.addObject();
        sys.put("role", "system");
        sys.put("content", systemPrompt);

        if (history != null) {
            int start = Math.max(0, history.size() - 10);
            for (int i = start; i < history.size(); i++) {
                MessageHistory h = history.get(i);
                ObjectNode m = messages.addObject();
                m.put("role",    h.getRole());
                m.put("content", h.getContent());
            }
        }

        ObjectNode userMsg = messages.addObject();
        userMsg.put("role",    "user");
        userMsg.put("content", userMessage);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(groqApiKey);

        HttpEntity<String> entity =
            new HttpEntity<>(objectMapper.writeValueAsString(body), headers);

        ResponseEntity<String> response =
            restTemplate.postForEntity(GROQ_URL, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        return root.at("/choices/0/message/content")
                   .asText("Désolé, je n'ai pas pu générer une réponse.");
    }

    private void persistLog(String message, String reply, String userEmail) {
        try {
            ChatbotLog chatLog = new ChatbotLog();
            chatLog.setMessage(message);
            chatLog.setResponse(reply);
            chatLog.setTimestamp(LocalDateTime.now());
            if (userEmail != null) {
                userRepository.findByEmail(userEmail).ifPresent(chatLog::setUser);
            }
            chatbotLogRepository.save(chatLog);
        } catch (Exception e) {
            log.warn("Impossible de persister le log chatbot : {}", e.getMessage());
        }
    }
}























