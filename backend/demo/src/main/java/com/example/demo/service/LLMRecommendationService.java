package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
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
import com.example.demo.recommendation.RecommendationOrchestrator;
import com.example.demo.repository.RecommandationRepository;
import com.example.demo.repository.UserAnswerRepository;
import com.example.demo.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class LLMRecommendationService {

    private static final Logger log = LoggerFactory.getLogger(LLMRecommendationService.class);

    private final RecommandationRepository   recommandationRepo;
    private final UserRepository             userRepository;
    private final UserAnswerRepository       userAnswerRepository;
    private final RecommendationOrchestrator orchestrator;
    private final ObjectMapper               objectMapper = new ObjectMapper();

    public LLMRecommendationService(
            RecommandationRepository recommandationRepo,
            UserRepository userRepository,
            UserAnswerRepository userAnswerRepository,
            RecommendationOrchestrator orchestrator) {
        this.recommandationRepo   = recommandationRepo;
        this.userRepository       = userRepository;
        this.userAnswerRepository = userAnswerRepository;
        this.orchestrator         = orchestrator;
    }

    @Transactional
    public Map<String, Object> generateAndSave(LLMGenerateRequest req) {
        if (req.userId == null || req.answers == null || req.answers.isEmpty())
            return errorResponse("Payload invalide : userId et answers obligatoires");

        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return errorResponse("Utilisateur introuvable : " + req.userId);

        List<LLMGenerateRequest.AnswerDetail> errors = req.answers.stream()
                .filter(a -> !a.isCorrect).collect(Collectors.toList());

        if (req.level != null && !req.level.isBlank()) {
            String niveauKey = req.level.toUpperCase().trim();
            Map<String, Object> cached = tryGetFromCache(user.getId(), niveauKey, errors.size());
            if (cached != null) return cached;
        }

        if (errors.isEmpty()) {
            Map<String, Object> perfect = buildPerfectResponse(req);
            saveToDb(user, req, 1, perfect, true, false);
            return perfect;
        }

        Map<String, Object> result = orchestrator.generate(req, errors);
        saveToDb(user, req, 1, result, false, Boolean.TRUE.equals(result.get("generatedByLLM")));
        return result;
    }

    @Transactional
    public Map<String, Object> generateForLevel(LevelRecommendationRequest req) {
        if (req.userId == null || req.level == null || req.role == null)
            return errorResponse("Payload invalide : userId, level et role obligatoires");

        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return errorResponse("Utilisateur introuvable : " + req.userId);

        String niveauKey = req.level.toUpperCase().trim();
        String roleNorm  = normalizeRole(req.role);
        Niveau niveau    = resolveNiveau(niveauKey);
        Profil profil    = resolveProfil(roleNorm);

        if (niveau == null || profil == null)
            return errorResponse("Niveau ou role invalide : " + req.level + " / " + req.role);

        List<UserAnswer> allAnswers =
                userAnswerRepository.findByUserIdAndNiveauAndProfil(req.userId, niveau, profil);

        if (allAnswers.isEmpty())
            return errorResponse("Aucune réponse trouvée pour ce niveau. "
                    + "Assurez-vous d'avoir complété au moins un quiz.");

        long correct = allAnswers.stream().filter(ua -> Boolean.TRUE.equals(ua.getIsCorrect())).count();
        int score = (int) correct;
        int total = allAnswers.size();

        List<UserAnswer> wrong = allAnswers.stream()
                .filter(ua -> Boolean.FALSE.equals(ua.getIsCorrect())).collect(Collectors.toList());

        Map<String, Object> cached = tryGetFromCache(user.getId(), niveauKey, wrong.size());
        if (cached != null) return cached;

        LLMGenerateRequest internalReq = new LLMGenerateRequest();
        internalReq.userId      = req.userId;
        internalReq.role        = roleNorm;
        internalReq.level       = niveauKey;
        internalReq.score       = score;
        internalReq.total       = total;
        internalReq.quizAttempt = 1;
        internalReq.answers     = toAnswerDetails(allAnswers);

        if (wrong.isEmpty()) {
            Map<String, Object> perfect = buildPerfectResponse(internalReq);
            saveToDb(user, internalReq, 1, perfect, true, false);
            return perfect;
        }

        List<LLMGenerateRequest.AnswerDetail> errorDetails = toAnswerDetails(wrong);
        Map<String, Object> result = orchestrator.generate(internalReq, errorDetails);
        saveToDb(user, internalReq, 1, result, false, Boolean.TRUE.equals(result.get("generatedByLLM")));
        return result;
    }

    @Transactional
    public void savePregenerated(LLMGenerateRequest req, Map<String, Object> result) {
        if (req.userId == null) return;
        User user = userRepository.findById(req.userId).orElse(null);
        if (user == null) return;
        saveToDb(user, req, 1, result, false, true);
    }

    // ── Cache BDD ──────────────────────────────────────────────────────────

    /**
     * Vérifie si une recommandation en cache est réutilisable.
     *
     
     *
     * Règle : le cache est valide seulement si :
     *   1. savedCorrections.size() >= errorsCount  (toutes les erreurs couvertes)
     *   2. visuals.size() >= weakPointsCount        (1 visuel par point à renforcer)
     */
    private Map<String, Object> tryGetFromCache(Long userId, String niveauKey, int errorsCount) {
        if (!recommandationRepo.existsByUserIdAndNiveau(userId, niveauKey)) return null;
        List<Recommandation> existing = recommandationRepo.findLatestByUserIdAndNiveau(userId, niveauKey);
        if (existing.isEmpty()) return null;

        Recommandation cached = existing.get(0);

        // ── Vérification 1 : corrections suffisantes ───────────────────────
        List<?> savedCorrections = parseJsonList(cached.getCorrections());
        int savedCount = savedCorrections != null ? savedCorrections.size() : 0;
        if (savedCount < errorsCount) {
            log.info("[Cache] Reco incomplète (corrections) → suppression userId={} niveau={}", userId, niveauKey);
            recommandationRepo.delete(cached);
            return null;
        }

        // ── Vérification 2 : visuels suffisants (FIX) ─────────────────────
        // On attend au moins autant de visuels que de weakPoints distincts 
        List<?> savedVisuals  = parseJsonList(cached.getVisuals());
        List<?> savedWeakPts  = parseJsonList(cached.getWeakPoints());
        int visualCount       = savedVisuals  != null ? savedVisuals.size()  : 0;
        int weakPointsCount   = savedWeakPts  != null ? Math.min(savedWeakPts.size(), 5) : 0;

        if (weakPointsCount > 0 && visualCount < weakPointsCount) {
            log.info("[Cache] Reco invalide : {} visuel(s) pour {} point(s) → suppression userId={} niveau={}",
                    visualCount, weakPointsCount, userId, niveauKey);
            recommandationRepo.delete(cached);
            return null;
        }

        log.info("[Cache] Reco réutilisée userId={} niveau={} ({} visuels, {} weakPoints)",
                userId, niveauKey, visualCount, weakPointsCount);
        return toResponseMap(cached);
    }

    // ── Sauvegarde BDD ─────────────────────────────────────────────────────

    private void saveToDb(User user, LLMGenerateRequest req, int attempt,
                          Map<String, Object> result, boolean isPerfect, boolean byLlm) {
        try {
            String niveauKey = req.level != null ? req.level.toUpperCase() : null;
            if (niveauKey != null && recommandationRepo.existsByUserIdAndNiveau(user.getId(), niveauKey)) {
                log.info("[BDD] Sauvegarde ignorée — déjà en BDD userId={} niveau={}", user.getId(), niveauKey);
                return;
            }
            Recommandation reco = new Recommandation();
            reco.setUser(user);
            reco.setType(RecommandationType.AI);
            reco.setContent(isPerfect ? "Score parfait."
                    : truncate((String) result.getOrDefault("globalAnalysis", ""), 500));
            reco.setNiveau(niveauKey);
            reco.setQuizAttempt(attempt);
            reco.setGlobalAnalysis((String) result.getOrDefault("globalAnalysis", ""));
            reco.setWeakPoints(toJson(result.get("weakPoints")));
            reco.setCorrections(toJson(result.get("corrections")));
            reco.setImprovements(toJson(result.get("improvements")));
            reco.setResources(toJson(result.get("resources")));
            reco.setResourcesExplanation((String) result.getOrDefault("resourcesExplanation", ""));
            reco.setVisuals(toJson(result.get("visuals")));
            reco.setVisualsExplanation((String) result.getOrDefault("visualsExplanation", ""));
            reco.setEncouragement((String) result.getOrDefault("encouragement", ""));
            reco.setScoreValue(req.score);
            reco.setScoreTotal(req.total);
            reco.setIsPerfect(isPerfect);
            reco.setGeneratedAt(LocalDateTime.now());
            reco.setGeneratedByLlm(byLlm);
            recommandationRepo.save(reco);
            log.info("[BDD] Sauvegarde OK userId={} niveau={}", user.getId(), niveauKey);
        } catch (Exception e) {
            log.error("[BDD] Erreur sauvegarde : {}", e.getMessage());
        }
    }

    // ── Score parfait ──────────────────────────────────────────────────────

    private Map<String, Object> buildPerfectResponse(LLMGenerateRequest req) {
        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("hasRecommendations", false);
        r.put("isPerfectScore",     true);
        r.put("score",              req.score);
        r.put("total",              req.total);
        r.put("scorePercent",       100);
        r.put("userRole",           req.role);
        r.put("niveau",             req.level);
        r.put("resourcesExplanation", "");
        r.put("message", isChild
                ? "🌟 Incroyable ! Tu as tout bon ! Tu peux passer au niveau suivant !"
                : "🎉 Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.");
        return r;
    }

    // ── BDD → Map réponse ─────────────────────────────────────────────────

    private Map<String, Object> toResponseMap(Recommandation r) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("hasRecommendations",   !Boolean.TRUE.equals(r.getIsPerfect()));
        dto.put("isPerfectScore",        Boolean.TRUE.equals(r.getIsPerfect()));
        dto.put("score",                 r.getScoreValue() != null ? r.getScoreValue() : 0);
        dto.put("total",                 r.getScoreTotal() != null ? r.getScoreTotal() : 0);
        dto.put("scorePercent",          computePct(r.getScoreValue(), r.getScoreTotal()));
        dto.put("niveau",                r.getNiveau());
        dto.put("generatedByLLM",        Boolean.TRUE.equals(r.getGeneratedByLlm()));
        dto.put("globalAnalysis",        r.getGlobalAnalysis()       != null ? r.getGlobalAnalysis()       : "");
        dto.put("encouragement",         r.getEncouragement()        != null ? r.getEncouragement()        : "");
        dto.put("resourcesExplanation",  r.getResourcesExplanation() != null ? r.getResourcesExplanation() : "");
        dto.put("weakPoints",            parseJsonList(r.getWeakPoints()));
        dto.put("corrections",           parseJsonList(r.getCorrections()));
        dto.put("improvements",          parseJsonList(r.getImprovements()));
        dto.put("resources",             parseJsonList(r.getResources()));
        dto.put("visuals",               parseJsonList(r.getVisuals()));
        dto.put("hasVisuals",            r.getVisuals() != null && !r.getVisuals().equals("[]") && !r.getVisuals().isEmpty());
        dto.put("visualsExplanation",    r.getVisualsExplanation() != null ? r.getVisualsExplanation() : "");
        List<?> corrections = (List<?>) dto.get("corrections");
        dto.put("errorsCount", corrections != null ? corrections.size() : 0);
        if (Boolean.TRUE.equals(r.getIsPerfect()))
            dto.put("message", "Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.");
        return dto;
    }

    // ── Utilitaires ───────────────────────────────────────────────────────

    private Map<String, Object> errorResponse(String msg) {
        log.error("[LLMRecommendationService] {}", msg);
        return Map.of("error", msg, "hasRecommendations", false);
    }

    private String normalizeRole(String role) {
        if (role == null) return "PROFESSIONNEL";
        String r = role.toUpperCase().trim();
        return "PRO".equals(r) ? "PROFESSIONNEL" : r;
    }

    private List<LLMGenerateRequest.AnswerDetail> toAnswerDetails(List<UserAnswer> answers) {
        return answers.stream().map(ua -> {
            LLMGenerateRequest.AnswerDetail d = new LLMGenerateRequest.AnswerDetail();
            if (ua.getQuestion() != null) {
                d.question      = ua.getQuestion().getQuestionText();
                d.competenceTag = ua.getQuestion().getCompetenceTag() != null
                        ? ua.getQuestion().getCompetenceTag() : ua.getCompetenceType();
                if (ua.getQuestion().getOptions() != null) {
                    d.correctAnswer = ua.getQuestion().getOptions().stream()
                            .filter(o -> Boolean.TRUE.equals(o.getIsCorrect()))
                            .map(o -> o.getOptionText()).findFirst().orElse("N/A");
                    String sel = ua.getSelectedOption() != null ? ua.getSelectedOption().trim() : null;
                    d.userAnswer = (sel != null)
                            ? ua.getQuestion().getOptions().stream()
                                    .filter(o -> (o.getId() != null && o.getId().toString().equals(sel))
                                            || sel.equalsIgnoreCase(o.getOptionText()))
                                    .map(o -> o.getOptionText()).findFirst().orElse(sel)
                            : "—";
                } else {
                    d.userAnswer = ua.getSelectedOption() != null ? ua.getSelectedOption() : "—";
                }
            } else {
                d.userAnswer = ua.getSelectedOption() != null ? ua.getSelectedOption() : "—";
            }
            d.isCorrect = Boolean.TRUE.equals(ua.getIsCorrect());
            return d;
        }).collect(Collectors.toList());
    }

    private Niveau resolveNiveau(String level) {
        if (level == null) return null;
        try { return Niveau.valueOf(level.toUpperCase()); }
        catch (IllegalArgumentException e) { return null; }
    }

    private Profil resolveProfil(String role) {
        if (role == null) return null;
        return switch (role.toUpperCase().trim()) {
            case "ENFANT"        -> Profil.ENFANT;
            case "PROFESSIONNEL" -> Profil.PROFESSIONNEL;
            default -> { try { yield Profil.valueOf(role.toUpperCase()); }
                         catch (Exception e) { yield null; } }
        };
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


