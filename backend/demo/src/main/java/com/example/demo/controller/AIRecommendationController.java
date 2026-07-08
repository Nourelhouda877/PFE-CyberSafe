package com.example.demo.controller;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.LLMGenerateRequest;
import com.example.demo.dto.LevelRecommendationRequest;
import com.example.demo.entity.Recommandation;
import com.example.demo.repository.RecommandationRepository;
import com.example.demo.service.LLMRecommendationService;
import com.fasterxml.jackson.databind.ObjectMapper;

/**
 * ═══════════════════════════════════════════════════════════════════
 * AIRecommendationController
 *
 * POST /api/recommendations/generate
 *   → Génère les recommandations LLM depuis un payload explicite.
 *
 * POST /api/recommendations/generate-for-level
 *   → Déclenché après la validation du quiz FINAL d'un niveau.
 *     Vérifie d'abord si une recommandation existe en BDD.
 *     Agrège toutes les UserAnswers du niveau (sessions + quiz final)
 *     puis génère une recommandation consolidée via Gemini.
 *     UNE SEULE recommandation par niveau — pas de régénération.
 *
 * GET  /api/recommendations/user/{userId}
 *   → Consulte les recommandations sauvegardées (historique / révision)
 *
 * GET  /api/recommendations/user/{userId}/niveau/{niveau}/exists
 *   → Vérifie si une recommandation existe et la retourne si oui.
 *     Retourne : { "exists": true/false, "data": {...} ou null }
 *
 * GET  /api/recommendations/user/{userId}/niveau/{niveau}
 *   → Historique pour un niveau précis
 * ═══════════════════════════════════════════════════════════════════
 */
@RestController
@RequestMapping("/api/recommendations")
public class AIRecommendationController {

    private final LLMRecommendationService llmService;
    private final RecommandationRepository recommandationRepo;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AIRecommendationController(
            LLMRecommendationService llmService,
            RecommandationRepository recommandationRepo) {
        this.llmService = llmService;
        this.recommandationRepo = recommandationRepo;
    }

    // ════════════════════════════════════════════════════════════════
    // POST /api/recommendations/generate
    // Signature inchangée — non-régression dashboards
    // ════════════════════════════════════════════════════════════════
    @PostMapping("/generate")
    public ResponseEntity<Map<String, Object>> generate(
            @RequestBody LLMGenerateRequest request) {

        Map<String, Object> result = llmService.generateAndSave(request);
        return ResponseEntity.ok(result);
    }

    // ════════════════════════════════════════════════════════════════
    // POST /api/recommendations/generate-for-level
    //
    // Appelé par le frontend après la validation du quiz FINAL d'un niveau.
    // Le backend :
    //   1. Vérifie si une recommandation existe déjà → réutilise sans régénérer
    //   2. Sinon : agrège TOUTES les UserAnswers du niveau et appelle Gemini
    //
    // Body JSON :
    // {
    //   "userId": 42,
    //   "role": "ENFANT",       // ou "PROFESSIONNEL" / "PRO"
    //   "level": "DEBUTANT",    // ou "INTERMEDIAIRE" / "EXPERT"
    //   "quizAttempt": 1        // optionnel, défaut = 1
    // }
    // ════════════════════════════════════════════════════════════════
    @PostMapping("/generate-for-level")
    public ResponseEntity<Map<String, Object>> generateForLevel(
            @RequestBody LevelRecommendationRequest request) {

        Map<String, Object> result = llmService.generateForLevel(request);
        return ResponseEntity.ok(result);
    }

    // ════════════════════════════════════════════════════════════════
    // POST /api/recommendations/save
    //
    // Reçoit les recommandations déjà générées côté client et les sauvegarde.
    // ════════════════════════════════════════════════════════════════
    @PostMapping("/save")
    public ResponseEntity<Map<String, Object>> savePregenerated(
            @RequestBody Map<String, Object> body) {

        try {
            LLMGenerateRequest req = new LLMGenerateRequest();
            req.userId      = body.get("userId") != null ? Long.parseLong(body.get("userId").toString()) : null;
            req.role        = (String) body.getOrDefault("role",        "ENFANT");
            req.level       = (String) body.getOrDefault("level",       "DEBUTANT");
            req.score       = body.get("score") != null  ? Integer.parseInt(body.get("score").toString())  : 0;
            req.total       = body.get("total") != null  ? Integer.parseInt(body.get("total").toString())  : 0;
            req.quizAttempt = body.get("quizAttempt") != null
                              ? Integer.parseInt(body.get("quizAttempt").toString()) : 1;

            Map<String, Object> result = new LinkedHashMap<>(body);
            result.put("hasRecommendations",  true);
            result.put("isPerfectScore",       false);
            result.put("generatedByLLM",       true);

            llmService.savePregenerated(req, result);
            return ResponseEntity.ok(Map.of("saved", true));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of("saved", false, "error", e.getMessage()));
        }
    }

    // ════════════════════════════════════════════════════════════════
    // GET /api/recommendations/user/{userId}
    // ════════════════════════════════════════════════════════════════
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getUserRecommendations(
            @PathVariable Long userId) {

        List<Recommandation> recos =
                recommandationRepo.findLLMRecommandationsByUserId(userId);

        List<Map<String, Object>> response = new ArrayList<>();
        for (Recommandation r : recos) {
            response.add(toResponseDto(r));
        }

        return ResponseEntity.ok(response);
    }

    // ════════════════════════════════════════════════════════════════
    // GET /api/recommendations/user/{userId}/niveau/{niveau}/exists
    //
    // Vérifie si une recommandation existe déjà pour cet utilisateur et ce niveau.
    // Utilisé par le frontend pour éviter de régénérer une recommandation déjà créée.
    // Retourne : { "exists": true/false, "data": {...} ou null }
    //
    // IMPORTANT : le champ "data" utilise les mêmes noms de champs que /generate
    // (score, total, scorePercent) pour la compatibilité avec les modals frontend.
    // ════════════════════════════════════════════════════════════════
    @GetMapping("/user/{userId}/niveau/{niveau}/exists")
    public ResponseEntity<Map<String, Object>> checkExists(
            @PathVariable Long userId,
            @PathVariable String niveau) {

        List<Recommandation> recos =
                recommandationRepo.findLatestByUserIdAndNiveau(userId, niveau.toUpperCase());

        if (recos.isEmpty()) {
            return ResponseEntity.ok(Map.of("exists", false));
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("exists", true);
        result.put("data", toResponseDto(recos.get(0)));
        return ResponseEntity.ok(result);
    }

    // ════════════════════════════════════════════════════════════════
    // GET /api/recommendations/user/{userId}/niveau/{niveau}
    // ════════════════════════════════════════════════════════════════
    @GetMapping("/user/{userId}/niveau/{niveau}")
    public ResponseEntity<List<Map<String, Object>>> getByNiveau(
            @PathVariable Long userId,
            @PathVariable String niveau) {

        List<Recommandation> recos =
                recommandationRepo.findByUserIdAndNiveauOrderByQuizAttemptDesc(userId, niveau.toUpperCase());

        List<Map<String, Object>> response = new ArrayList<>();
        for (Recommandation r : recos) {
            response.add(toResponseDto(r));
        }

        return ResponseEntity.ok(response);
    }

    // ════════════════════════════════════════════════════════════════
    // DELETE /api/recommendations/user/{userId}/niveau/{niveau}
    //
    // Supprime la recommandation sauvegardée pour un utilisateur/niveau.
    // Utile pour forcer une régénération complète.
    // ════════════════════════════════════════════════════════════════
    @org.springframework.web.bind.annotation.DeleteMapping("/user/{userId}/niveau/{niveau}")
    public ResponseEntity<Map<String, Object>> deleteByNiveau(
            @PathVariable Long userId,
            @PathVariable String niveau) {

        List<Recommandation> recos =
                recommandationRepo.findLatestByUserIdAndNiveau(userId, niveau.toUpperCase());

        if (recos.isEmpty()) {
            return ResponseEntity.ok(Map.of("deleted", false, "message", "Aucune recommandation trouvée"));
        }

        recommandationRepo.deleteAll(recos);
        return ResponseEntity.ok(Map.of(
            "deleted", true,
            "count", recos.size(),
            "message", "Recommandation(s) supprimée(s) — régénération possible"
        ));
    }

    // ════════════════════════════════════════════════════════════════
    // HELPERS
    // ════════════════════════════════════════════════════════════════

    /**
     * Convertit une Recommandation en Map compatible avec tous les dashboards.
     *
     * Nommage des champs score :
     *   - "score"        → nb de bonnes réponses  (attendu par AIRecommendationsModal)
     *   - "total"        → total de questions      (attendu par AIRecommendationsModal)
     *   - "scorePercent" → pourcentage             (attendu par les deux modals)
     *
     * Les anciens champs "scoreValue" et "scoreTotal" sont conservés en alias
     * pour la rétro-compatibilité avec RecommendationsHistoryModal.
     */
    private Map<String, Object> toResponseDto(Recommandation r) {
        int scoreVal = r.getScoreValue() != null ? r.getScoreValue() : 0;
        int scoreTotal = r.getScoreTotal() != null ? r.getScoreTotal() : 0;
        int pct = computePct(r.getScoreValue(), r.getScoreTotal());

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id",                   r.getId());
        dto.put("niveau",               r.getNiveau());
        dto.put("quizAttempt",          r.getQuizAttempt());
        dto.put("isPerfect",            r.getIsPerfect());
        dto.put("isPerfectScore",        Boolean.TRUE.equals(r.getIsPerfect())); // alias pour AIRecommendationsModal
        dto.put("hasRecommendations",   !Boolean.TRUE.equals(r.getIsPerfect()));

        // Champs score — double nommage pour compatibilité
        dto.put("score",                scoreVal);   // attendu par AIRecommendationsModal
        dto.put("total",                scoreTotal); // attendu par AIRecommendationsModal
        dto.put("scoreValue",           scoreVal);   // alias rétro-compat RecommendationsHistoryModal
        dto.put("scoreTotal",           scoreTotal); // alias rétro-compat RecommendationsHistoryModal
        dto.put("scorePercent",         pct);

        dto.put("generatedAt",          r.getGeneratedAt());
        dto.put("generatedByLlm",       r.getGeneratedByLlm());
        dto.put("generatedByLLM",       r.getGeneratedByLlm()); // alias camelCase frontend

        dto.put("globalAnalysis",       r.getGlobalAnalysis() != null ? r.getGlobalAnalysis() : "");
        dto.put("encouragement",        r.getEncouragement() != null ? r.getEncouragement() : "");
        dto.put("resourcesExplanation", r.getResourcesExplanation() != null ? r.getResourcesExplanation() : "");

        dto.put("weakPoints",           parseJson(r.getWeakPoints(),   List.class));
        dto.put("corrections",          parseJson(r.getCorrections(),  List.class));
        dto.put("improvements",         parseJson(r.getImprovements(), List.class));
        dto.put("resources",            parseJson(r.getResources(),    List.class));

        // Visuels (images + mind maps)
        List<?> visualsList = parseJson(r.getVisuals(), List.class);
        dto.put("visuals",              visualsList != null ? visualsList : List.of());
        dto.put("hasVisuals",           visualsList != null && !visualsList.isEmpty());
        dto.put("visualsExplanation",   r.getVisualsExplanation() != null ? r.getVisualsExplanation() : "");

        // errorsCount déduit des corrections
        List<?> corrections = (List<?>) dto.get("corrections");
        dto.put("errorsCount", corrections != null ? corrections.size() : 0);

        // Message pour score parfait
        if (Boolean.TRUE.equals(r.getIsPerfect())) {
            dto.put("message", "Félicitations ! Score parfait. Vous pouvez accéder au niveau suivant.");
        }

        return dto;
    }

    private int computePct(Integer value, Integer total) {
        if (value == null || total == null || total == 0) return 0;
        return (int) Math.round((double) value / total * 100);
    }

    @SuppressWarnings("unchecked")
    private <T> T parseJson(String json, Class<T> cls) {
        if (json == null || json.isBlank()) {
            return cls == List.class ? (T) List.of() : null;
        }
        try {
            return objectMapper.readValue(json, objectMapper.constructType(cls));
        } catch (Exception e) {
            return cls == List.class ? (T) List.of() : null;
        }
    }
}

