package com.example.demo.recommendation;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.demo.dto.LLMGenerateRequest;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  RecommendationOrchestrator
 *  Chef d'orchestre du système de recommandation personnalisé
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Coordonne les trois services spécialisés :
 *    1. GroqExplanationService  → explications pédagogiques dynamiques via Groq API
 *    2. TavilyResourceService   → ressources web + vidéos YouTube par competenceTag
 *    3. StaticVisualService     → images PNG + mind maps par competenceTag  [NOUVEAU]
 *
 *  Flux d'exécution :
 *    ┌──────────────────────────────────────────────────────────────────────┐
 *    │  Erreurs détectées (mauvaises réponses avec competenceTag)           │
 *    │        ↓                    ↓                    ↓                  │
 *    │  [Groq API]           [Tavily API]         [StaticVisuals]          │
 *    │  Explications         Articles + Vidéos    Images PNG              │
 *    │  dynamiques           par tag              + Mind Maps par tag     │
 *    │        ↓                    ↓                    ↓                  │
 *    │  corrections[]        resources[]          visuals[]               │
 *    │        └────────────────────┴────────────────────┘                  │
 *    │                             ↓                                        │
 *    │  Assemblage de la réponse finale personnalisée                       │
 *    │  (analyse, weakPoints, corrections, ressources, visuels...)          │
 *    └──────────────────────────────────────────────────────────────────────┘
 *
 *  Personnalisation selon :
 *    - les competenceTag des questions incorrectes
 *    - le niveau (DEBUTANT / INTERMEDIAIRE / EXPERT)
 *    - le profil (ENFANT / PROFESSIONNEL)
 *    - le score obtenu
 *
 *  En cas d'échec de l'un des services → fallback intelligent,
 *  jamais de réponse vide côté frontend.
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Service
public class RecommendationOrchestrator {

    private static final Logger log = LoggerFactory.getLogger(RecommendationOrchestrator.class);

    private final GroqExplanationService groqService;
    private final TavilyResourceService  tavilyService;
    private final StaticVisualService    visualService;   // [NOUVEAU]

    public RecommendationOrchestrator(
            GroqExplanationService groqService,
            TavilyResourceService tavilyService,
            StaticVisualService visualService) {             // [NOUVEAU]
        this.groqService   = groqService;
        this.tavilyService = tavilyService;
        this.visualService = visualService;                  // [NOUVEAU]
    }

    // ────────────────────────────────────────────────────────────────────────
    //  POINT D'ENTRÉE PRINCIPAL
    // ────────────────────────────────────────────────────────────────────────

    /**
     * Génère une recommandation complète, personnalisée et dynamique.
     *
     * @param req    requête contenant userId, role, level, score, answers
     * @param errors liste des réponses incorrectes avec leurs competenceTag
     * @return map complète compatible avec le frontend (AIRecommendationsModal)
     */
    public Map<String, Object> generate(
            LLMGenerateRequest req,
            List<LLMGenerateRequest.AnswerDetail> errors) {

        boolean isChild = "ENFANT".equalsIgnoreCase(req.role);
        int pct = req.total > 0
                ? (int) Math.round((double) req.score / req.total * 100)
                : 0;

        // ── 1. Extraire les compétences faibles depuis les competenceTag ────
        List<String> weakPoints     = extractWeakPoints(errors);
        List<String> competenceTags = extractCompetenceTags(errors);

        log.info("[Orchestrator] userId={} niveau={} profil={} erreurs={} competenceTags={}",
                req.userId, req.level, req.role, errors.size(), competenceTags);

        // ── 2a. Explications pédagogiques dynamiques via Groq ──────────────
        //    Groq génère des explications spécifiques à chaque competenceTag
        List<Map<String, Object>> corrections = List.of();
        boolean groqUsed = false;
        try {
            corrections = groqService.generateExplanations(errors, isChild, req.level);
            groqUsed = corrections.stream()
                    .anyMatch(c -> Boolean.TRUE.equals(c.get("generatedByLLM")));
            log.info("[Orchestrator] Groq → {} correction(s) dynamique(s) (llm={})",
                    corrections.size(), groqUsed);
        } catch (Exception e) {
            log.warn("[Orchestrator] Groq échoué, fallback statique : {}", e.getMessage());
            corrections = groqService.generateExplanations(errors, isChild, req.level);
        }

        // ── 2b. Ressources par competenceTag via Tavily ────────────────────
        //    Tavily recherche automatiquement des ressources selon les tags ratés
        //    Ex: tag "virus" → articles + vidéos sur les virus informatiques
        List<Map<String, Object>> resources = new ArrayList<>();
        boolean tavilyUsed = false;
        try {
            resources  = tavilyService.searchResources(weakPoints, weakPoints, req.role, req.level);
            tavilyUsed = !resources.isEmpty();
            log.info("[Orchestrator] Tavily → {} ressource(s) par compétence (ok={})",
                    resources.size(), tavilyUsed);
        } catch (Exception e) {
            log.warn("[Orchestrator] Tavily échoué : {}", e.getMessage());
        }

        // Toujours enrichir avec les ressources statiques ciblées par tag.
        // Les statiques ciblées sont PRIORITAIRES sur les résultats Tavily génériques :
        // on les insère EN TÊTE si Tavily n'a rien retourné, sinon en complément.
        List<String> tagsForStatic = weakPoints;
        List<Map<String, Object>> staticRes =
                tavilyService.buildStaticResources(isChild, tagsForStatic);

        if (!tavilyUsed) {
            // Tavily vide → les statiques ciblées deviennent la liste principale
            resources = new ArrayList<>(staticRes);
        } else {
            // Tavily a retourné des résultats → compléter jusqu'à 8 avec les statiques ciblées
            for (Map<String, Object> sr : staticRes) {
                if (resources.size() >= 8) break;
                String url = (String) sr.get("url");
                boolean alreadyPresent = resources.stream()
                        .anyMatch(r -> url.equals(r.get("url")));
                if (!alreadyPresent) resources.add(sr);
            }
        }
        log.info("[Orchestrator] Après enrichissement statique → {} ressource(s) totales", resources.size());

        // ── 2c. Visuels statiques (images + mind maps) par competenceTag ──
        //    IMPORTANT : on utilise UNIQUEMENT weakPoints (top 5 par fréquence)
        //    afin que les visuels correspondent exactement aux "Points à renforcer"
        //    affichés dans l'UI. Ne jamais utiliser competenceTags ici car il peut
        //    contenir des tags (ex: "fondamentaux", "réglementation") absents du top 5.
        List<Map<String, Object>> visuals = new ArrayList<>();
        try {
            List<String> visualTags = weakPoints.stream()
                    .map(String::toLowerCase)
                    .collect(java.util.stream.Collectors.toList());
            visuals = visualService.getVisualsForTags(visualTags, isChild);
            log.info("[Orchestrator] Visuals → {} visuel(s) sélectionné(s) (tags={})",
                    visuals.size(), visualTags);
        } catch (Exception e) {
            log.warn("[Orchestrator] StaticVisualService échoué : {}", e.getMessage());
        }

        // ── 3. Conseils d'amélioration personnalisés par compétence ────────
        //    Groq génère des conseils adaptés aux competenceTags ratés
        List<String> improvements = groqService.generateImprovementAdvice(
                weakPoints, isChild, req.level, pct);

        // ── 4. Textes contextuels ──────────────────────────────────────────
        String globalAnalysis       = buildGlobalAnalysis(errors, weakPoints, pct, isChild);
        String encouragement        = buildEncouragement(pct, isChild);
        String resourcesExplanation = buildResourcesExplanation(
                resources, weakPoints, weakPoints, isChild, tavilyUsed);
        String visualsExplanation   = buildVisualsExplanation(visuals, competenceTags, isChild); // [NOUVEAU]

        // ── 5. Assemblage de la réponse finale ─────────────────────────────
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("hasRecommendations",   true);
        result.put("isPerfectScore",        false);
        result.put("score",                 req.score);
        result.put("total",                 req.total);
        result.put("scorePercent",          pct);
        result.put("userRole",              req.role);
        result.put("niveau",                req.level);
        result.put("errorsCount",           errors.size());
        result.put("generatedByLLM",        groqUsed || tavilyUsed);
        result.put("generatedByGroq",       groqUsed);
        result.put("generatedByTavily",     tavilyUsed);
        result.put("globalAnalysis",        globalAnalysis);
        result.put("weakPoints",            weakPoints);
        result.put("competenceTags",        competenceTags);
        result.put("corrections",           corrections);
        result.put("improvements",          improvements);
        result.put("resources",             resources);
        result.put("resourcesExplanation",  resourcesExplanation);
        result.put("encouragement",         encouragement);

        // ── Champs visuels [NOUVEAU] ─────────────────────────────────────
        result.put("visuals",              visuals);
        result.put("visualsExplanation",   visualsExplanation);
        result.put("hasVisuals",           !visuals.isEmpty());

        result.put("_stats", Map.of(
                "totalResources",  resources.size(),
                "videoCount",      resources.stream().filter(r -> "video".equals(r.get("type"))).count(),
                "articleCount",    resources.stream().filter(r -> "article".equals(r.get("type"))).count(),
                "coursCount",      resources.stream().filter(r -> "cours".equals(r.get("type"))).count(),
                "visualCount",     (long) visuals.size(),          // [NOUVEAU]
                "mindmapCount",    visuals.stream().filter(v -> "mindmap".equals(v.get("type"))).count()  // [NOUVEAU]
        ));

        log.info("[Orchestrator] Réponse finale : {} corrections, {} ressources ({} vidéos), {} visuels, tags={}",
                corrections.size(), resources.size(),
                resources.stream().filter(r -> "video".equals(r.get("type"))).count(),
                visuals.size(),
                competenceTags);

        return result;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  EXTRACTION DES POINTS FAIBLES ET COMPETENCE TAGS
    // ────────────────────────────────────────────────────────────────────────

    /**
     * Extrait les points faibles depuis les competenceTag des erreurs.
     * Triés par fréquence décroissante (la compétence la plus ratée en premier).
     */
    private List<String> extractWeakPoints(List<LLMGenerateRequest.AnswerDetail> errors) {
        Map<String, Long> freq = errors.stream()
                .filter(a -> a.competenceTag != null && !a.competenceTag.isBlank())
                .collect(Collectors.groupingBy(a -> a.competenceTag, Collectors.counting()));

        List<String> points = freq.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(Map.Entry::getKey)
                .limit(5)
                .collect(Collectors.toList());

        return points.isEmpty() ? List.of("Cybersécurité générale") : points;
    }

    /**
     * Extrait les competenceTag uniques et distincts des erreurs.
     * Ces tags sont utilisés par Tavily pour cibler les recherches de ressources
     * et par StaticVisualService pour sélectionner les visuels appropriés.
     */
    private List<String> extractCompetenceTags(List<LLMGenerateRequest.AnswerDetail> errors) {
        return errors.stream()
                .filter(a -> a.competenceTag != null && !a.competenceTag.isBlank())
                .map(a -> a.competenceTag.toLowerCase().trim())
                .distinct()
                .limit(6)   // MAX_VISUALS = 6 dans StaticVisualService
                .collect(Collectors.toList());
    }

    // ────────────────────────────────────────────────────────────────────────
    //  TEXTES CONTEXTUELS
    // ────────────────────────────────────────────────────────────────────────

    private String buildGlobalAnalysis(
            List<LLMGenerateRequest.AnswerDetail> errors,
            List<String> weakPoints,
            int pct,
            boolean isChild) {

        String domainsStr = String.join(", ", weakPoints);

        if (isChild) {
            if (pct >= 80) {
                return "Bravo ! Tu as très bien réussi ce quiz (" + pct + "%). "
                     + "Tu as fait " + errors.size() + " petite(s) erreur(s). "
                     + "Les thèmes à réviser : " + domainsStr + ". Encore un petit effort !";
            } else if (pct >= 50) {
                return "C'est bien ! Tu as obtenu " + pct + "% à ce quiz. "
                     + "Tu as " + errors.size() + " erreur(s) sur des thèmes comme : " + domainsStr + ". "
                     + "Avec un peu de révision tu seras encore meilleur !";
            } else {
                return "Tu as répondu à " + pct + "% des questions correctement. "
                     + "Tu as " + errors.size() + " erreur(s) à corriger. "
                     + "Les thèmes à revoir : " + domainsStr + ". Ne te décourage pas, continue !";
            }
        } else {
            if (pct >= 80) {
                return "Excellente performance (" + pct + "%). "
                     + errors.size() + " erreur(s) détectée(s) sur " + weakPoints.size() + " compétence(s). "
                     + "Compétences à consolider : " + domainsStr + ". Quelques ajustements suffiront.";
            } else if (pct >= 50) {
                return "Score correct (" + pct + "%). "
                     + errors.size() + " réponse(s) incorrecte(s) identifiée(s). "
                     + "Compétences prioritaires à renforcer : " + domainsStr + ". "
                     + "Un plan de révision ciblé est recommandé.";
            } else {
                return "Score de " + pct + "% — " + errors.size() + " erreur(s) détectée(s). "
                     + "Lacunes identifiées sur les compétences : " + domainsStr + ". "
                     + "Une révision approfondie de ces compétences est fortement recommandée.";
            }
        }
    }

    private String buildEncouragement(int pct, boolean isChild) {
        if (pct >= 80) {
            return isChild
                    ? "🌟 Excellent travail ! Tu maîtrises déjà très bien ces notions !"
                    : "✅ Très bonne performance (" + pct + "%). Quelques ajustements suffiront.";
        } else if (pct >= 50) {
            return isChild
                    ? "👍 Bien joué ! Tu progresses bien. Revois les points marqués !"
                    : "📈 Score correct (" + pct + "%). Renforcez les compétences lacunaires identifiées.";
        } else {
            return isChild
                    ? "💪 Ne te décourage pas ! Tout le monde apprend à son rythme. Tu vas y arriver !"
                    : "🎯 Score de " + pct + "%. Une révision approfondie des compétences est recommandée.";
        }
    }

    private String buildResourcesExplanation(
            List<Map<String, Object>> resources,
            List<String> competenceTags,
            List<String> weakPoints,
            boolean isChild,
            boolean tavilyUsed) {

        long videoCount   = resources.stream().filter(r -> "video".equals(r.get("type"))).count();
        long articleCount = resources.stream().filter(r -> "article".equals(r.get("type"))).count();

        // Utiliser les weakPoints (= competenceTags passés ici) pour l'affichage
        String domains = !competenceTags.isEmpty()
                ? String.join(", ", competenceTags)
                : (!weakPoints.isEmpty()
                        ? String.join(", ", weakPoints)
                        : "cybersécurité");

        if (isChild) {
            StringBuilder sb = new StringBuilder();
            sb.append("Ces ressources t'aident à mieux comprendre les compétences à améliorer : ").append(domains).append(".");
            if (videoCount > 0) sb.append(" 🎬 ").append(videoCount).append(" vidéo(s) pour apprendre en s'amusant !");
            if (articleCount > 0) sb.append(" 📄 ").append(articleCount).append(" article(s) à lire avec un adulte.");
            return sb.toString();
        } else {
            StringBuilder sb = new StringBuilder();
            sb.append("Ressources sélectionnées selon vos compétences à renforcer : ").append(domains).append(".");
            if (videoCount > 0) sb.append(" Inclut ").append(videoCount).append(" vidéo(s) explicative(s).");
            if (articleCount > 0) sb.append(" ").append(articleCount).append(" article(s) de sources officielles.");
            if (tavilyUsed) sb.append(" Sources recherchées en temps réel selon vos erreurs.");
            return sb.toString();
        }
    }

    /**
     * Construit le texte d'explication de la section visuels. [NOUVEAU]
     */
    private String buildVisualsExplanation(
            List<Map<String, Object>> visuals,
            List<String> competenceTags,
            boolean isChild) {

        if (visuals.isEmpty()) return "";

        long imageCount   = visuals.stream().filter(v -> "image".equals(v.get("type"))).count();
        long mindmapCount = visuals.stream().filter(v -> "mindmap".equals(v.get("type"))).count();

        String domains = !competenceTags.isEmpty()
                ? String.join(", ", competenceTags)
                : "cybersécurité";

        if (isChild) {
            StringBuilder sb = new StringBuilder();
            sb.append("Voici des images pour t'aider à mieux comprendre : ").append(domains).append(".");
            if (imageCount > 0) sb.append(" 🖼️ ").append(imageCount).append(" infographie(s) colorée(s).");
            return sb.toString();
        } else {
            StringBuilder sb = new StringBuilder();
            sb.append("Supports visuels sélectionnés pour les compétences : ").append(domains).append(".");
            if (imageCount > 0) sb.append(" 🖼️ ").append(imageCount).append(" infographie(s) explicative(s).");
            if (mindmapCount > 0) sb.append(" 🗺️ ").append(mindmapCount).append(" carte(s) mentale(s) pour structurer vos connaissances.");
            return sb.toString();
        }
    }
}