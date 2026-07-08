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

    // Salutations detectees cote service (avant tout appel LLM)
    private static final List<String> GREETING_TRIGGERS = Arrays.asList(
        "bonjour","bonsoir","salut","hello","hi","hey","coucou","yo",
        "bonj","bjr","bsr","slt","bon jour","bonne nuit","bonne soiree",
        "bonne journee","au revoir","bye","ciao","a bientot","merci","thanks"
    );

    private boolean isGreetingOnly(String message) {
        String lower = message.toLowerCase().trim();
        if (lower.length() > 40) return false;
        return GREETING_TRIGGERS.stream().anyMatch(g -> {
            if (lower.equals(g)) return true;
            if (lower.startsWith(g + " ") || lower.startsWith(g + "!") || lower.startsWith(g + ",") || lower.startsWith(g + ".")) {
                String rest = lower.substring(g.length()).trim().replaceAll("[!,.]", "").trim();
                if (rest.isEmpty()) return true;
                return !rest.contains(" ") && rest.length() <= 10;
            }
            return false;
        });
    }

    private String buildGreetingReply(String userEmail) {
        Optional<User> userOpt = userEmail != null ? userRepository.findByEmail(userEmail) : Optional.empty();
        Role role = userOpt.map(User::getRole).orElse(null);

        if (Role.ENFANT.equals(role)) {
            return "Salut ! Je suis CyberBot ! Qu'est-ce que tu veux apprendre sur la cybersecurite ?";
        } else if (Role.PROFESSIONNEL.equals(role)) {
            return "Bonjour ! Je suis CyberBot, votre assistant cybersecurite. Comment puis-je vous aider ?";
        } else {
            return "Bonjour ! Je suis CyberBot, votre assistant cybersecurite. Posez-moi vos questions !";
        }
    }

    public ChatResponse chat(ChatRequest request, String userEmail) {
        String message = request.getMessage() == null ? "" : request.getMessage().trim();
        if (message.isBlank()) return ChatResponse.offTopic();

        if (isGreetingOnly(message)) {
            String reply = buildGreetingReply(userEmail);
            persistLog(message, reply, userEmail);
            return new ChatResponse(reply, false);
        }

        // Classifier désactivé pour les messages courts (max 60 chars) :
        // les fautes de frappe ou tournures inhabituelles (ex: "fishning") seraient
        // faussement rejetées. Le LLM lui-même refuse les hors-sujets via son system prompt.
        boolean skipClassifier = message.length() <= 60;
        if (!skipClassifier) {
            ClassificationResult classification = domainClassifier.classify(message, getLastBotMessage(request.getHistory()));
            if (!classification.isCyberSecurity) {
                return ChatResponse.offTopic();
            }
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
            log.error("[Groq] Erreur lors de l'appel API: {}", e.getMessage());
            // Détecter si c'est un problème de clé API
            String errMsg = e.getMessage() != null ? e.getMessage().toLowerCase() : "";
            if (errMsg.contains("401") || errMsg.contains("403") || errMsg.contains("invalid api key")
                    || errMsg.contains("api key") || errMsg.contains("authentication")) {
                ChatResponse r = new ChatResponse();
                r.setReply("⚠️ Le service IA est temporairement indisponible (clé API invalide). Veuillez contacter l'administrateur.");
                return r;
            }
            return ChatResponse.errorFallback();
        }
    }

    public List<ChatHistoryResponse> getHistory(String userEmail) {
        return userRepository.findByEmail(userEmail)
            .map(user -> chatbotLogRepository.findByUserOrderByTimestampAsc(user)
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

    public void clearHistory(String userEmail) {
        userRepository.findByEmail(userEmail).ifPresent(user ->
            chatbotLogRepository.deleteByUser(user)
        );
    }

    private String buildProfileContext(String userEmail) {
        if (userEmail == null) return "";
        Optional<User> userOpt = userRepository.findByEmail(userEmail);
        if (userOpt.isEmpty()) return "";
        User user = userOpt.get();
        Role role = user.getRole();

        if (Role.ENFANT.equals(role)) {
            String prenom = user.getPrenom() != null ? user.getPrenom() : "toi";
            return "========================================\n"
                 + "PROFIL UTILISATEUR : ENFANT (prenom : " + prenom + ")\n"
                 + "========================================\n"
                 + "REGLES ABSOLUES :\n"
                 + "1. LANGAGE : Mots simples du quotidien. Jamais de termes techniques sans explication.\n"
                 + "2. LONGUEUR : Maximum 100 mots. Court = mieux.\n"
                 + "3. EMOJIS : 2-3 emojis par reponse.\n"
                 + "4. TON : Bienveillant, encourageant, comme un grand frere/soeur.\n"
                 + "5. METAPHORES : Compare a des choses concretes (mot de passe = cle de maison, virus = rhume pour l'ordi).\n"
                 + "6. EXEMPLES : Tires du quotidien de l'enfant (jeux video, ecole, reseaux sociaux).\n"
                 + "7. STRUCTURE : Maximum 3 points. Pas de tableaux.\n"
                 + "8. INTERDIT : Pas de sigles non expliques (CVE, NIST, ISO...), pas de code, pas de commandes.\n"
                 + "9. FIN : Termine par une question d'encouragement (\"Tu as compris ?\").\n";

        } else if (Role.PROFESSIONNEL.equals(role)) {
            String prenom = user.getPrenom() != null ? user.getPrenom() : "";
            String prenomPart = prenom.isEmpty() ? "" : " (prenom : " + prenom + ")";
            return "========================================\n"
                 + "PROFIL UTILISATEUR : PROFESSIONNEL" + prenomPart + "\n"
                 + "========================================\n"
                 + "REGLES :\n"
                 + "1. LANGAGE : Vocabulaire technique precis, sans simplification excessive.\n"
                 + "2. LONGUEUR : Reponse complete jusqu'a 400 mots si necessaire.\n"
                 + "3. STANDARDS : Cite NIST CSF, OWASP Top 10, ISO 27001/27002, MITRE ATT&CK, CVE/CVSS quand pertinent.\n"
                 + "4. STRUCTURE : Listes a puces, sections claires, exemples concrets d'entreprise.\n"
                 + "5. PROFONDEUR : Explique les mecanismes techniques, vecteurs d'attaque, contre-mesures.\n"
                 + "6. RECOMMANDATIONS : Outils, configurations, procedures actionnables.\n"
                 + "7. NUANCES : Limites, compromis securite/performance, cas particuliers.\n"
                 + "8. PAS D'EMOJIS sauf si justifie.\n";
        }
        return "";
    }

    private String buildRagContext(RagMatch match) {
        RagEntry e = match.entry;
        return String.format(
            "CONTEXTE RAG (similarite=%.2f) :\n"
          + "Question de reference : %s\n"
          + "Reponse de reference  : %s\n"
          + "--\n"
          + "Utilise ce contexte comme base principale de ta reponse.\n",
            match.score, e.getQuestion(), e.getAnswer());
    }

    private String buildSystemPrompt(String profileContext, String ragContext) {
        return String.format(
            "Tu es CyberBot, un assistant expert EXCLUSIVEMENT specialise en cybersecurite.\n"
          + "Tu reponds UNIQUEMENT aux questions relatives a la cybersecurite.\n\n"
          + "IMPORTANT : Si l'utilisateur envoie une salutation (bonjour, bonsoir, salut, hello, hi, bonne nuit, au revoir, bye, merci, etc.),\n"
          + "reponds toujours poliment et invite-le a poser une question sur la cybersecurite.\n"
          + "Ne reponds JAMAIS \"Je suis specialise uniquement en cybersecurite\" a une simple salutation.\n\n"
          + "Si une question n'est PAS liee a la cybersecurite (et que ce n'est pas une salutation), reponds exactement :\n"
          + "\"Je suis specialise uniquement en cybersecurite.\"\n\n"
          + "%s\n\n"
          + "%s\n\n"
          + "Reponds toujours en francais sauf si l'utilisateur ecrit dans une autre langue.\n"
          + "ADAPTE IMPERATIVEMENT ton style, ton vocabulaire et ta longueur selon le profil utilisateur ci-dessus.\n"
          + "Un enfant doit recevoir une reponse simple et courte. Un professionnel doit recevoir une reponse technique et complete.\n",
            profileContext, ragContext);
    }

    private String callGroqLlama(String userMessage,
                                  List<MessageHistory> history,
                                  String systemPrompt) throws Exception {
        if (groqApiKey == null || groqApiKey.isBlank()) {
            throw new IllegalStateException("GROQ_API_KEY non configure");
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

        ResponseEntity<String> response;
        try {
            response = restTemplate.postForEntity(GROQ_URL, entity, String.class);
        } catch (org.springframework.web.client.HttpClientErrorException e) {
            log.error("[Groq] Erreur HTTP {} — body: {}", e.getStatusCode(), e.getResponseBodyAsString());
            throw new RuntimeException("Groq API error: " + e.getStatusCode() + " — vérifiez la clé API dans application.properties");
        }

        JsonNode root = objectMapper.readTree(response.getBody());

        // Vérifier si Groq a renvoyé une erreur dans le body (ex: clé invalide, rate limit)
        if (root.has("error")) {
            String errMsg = root.at("/error/message").asText("Erreur inconnue");
            String errType = root.at("/error/type").asText("");
            log.error("[Groq] Erreur API: type={} message={}", errType, errMsg);
            throw new RuntimeException("Groq API error: " + errMsg);
        }

        String content = root.at("/choices/0/message/content").asText("");
        if (content.isBlank()) {
            log.error("[Groq] Réponse vide — body complet: {}", response.getBody());
            throw new RuntimeException("Groq a retourné une réponse vide");
        }
        return content;
    }

    /**
     * Extrait le dernier message du bot depuis l'historique de conversation.
     * Utilisé pour détecter les messages de suivi conversationnel.
     */
    private String getLastBotMessage(List<MessageHistory> history) {
        if (history == null || history.isEmpty()) return null;
        for (int i = history.size() - 1; i >= 0; i--) {
            MessageHistory h = history.get(i);
            if ("assistant".equals(h.getRole()) || "bot".equals(h.getRole())) {
                return h.getContent();
            }
        }
        return null;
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


















































