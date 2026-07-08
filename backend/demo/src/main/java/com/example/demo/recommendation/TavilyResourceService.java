package com.example.demo.recommendation;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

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
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

/**
 * TavilyResourceService — v4
 *
 * CORRECTIONS v4 :
 *   - FIX #1 : buildTagVideoQuery() supprime le préfixe "site:youtube.com"
 *              (il était en doublon avec include_domains → résultats vides)
 *   - FIX #2 : searchArticles() utilise include_domains en mode OPTIONNEL
 *              via "include_domains_optional" pour ne pas bloquer les résultats
 *   - FIX #3 : normalizeTag() pour harmoniser les tags camelCase/accents/majuscules
 *              avant passage dans enrichTagQuery() → "MotDePasse" → "mot de passe"
 *   - FIX #4 : enrichWithTaggedResources() utilise normalizeTag() pour matcher
 *              les valeurs réelles du frontend (ex: "MotDePasse", "ViePrivee")
 *   - FIX #5 : buildStaticResources() passe aussi par enrichWithTaggedResources()
 *              avec les competenceTags normalisés
 */
@Service
public class TavilyResourceService {

    private static final Logger log = LoggerFactory.getLogger(TavilyResourceService.class);

    private static final String TAVILY_URL = "https://api.tavily.com/search";

    // ── LIMITES ──────────────────────────────────────────────────────────────
    private static final int MAX_PER_TAG = 2;
    private static final int MAX_TAGS    = 6;
    private static final int MAX_VIDEOS  = 3;
    private static final int MAX_TOTAL   = 10;

    // ── SEUIL DE SCORE ──────────────────────────────────────────────────────
    private static final double MIN_SCORE = 0.25;  // abaissé encore (v4) pour plus de résultats

    // ── Compiled regex patterns ──────────────────────────────────────────────
    private static final Pattern URI_PATTERN      = Pattern.compile("uri=[^\\s]+");
    private static final Pattern QID_PATTERN      = Pattern.compile("qid=[^\\s&]+");
    private static final Pattern HEADER_PATTERN   = Pattern.compile("(?m)^#[^\\n]*\\n?");
    private static final Pattern METADATA_PATTERN = Pattern.compile("\\d+ subscribers[^\\n]*(views|likes)");

    @Value("${tavily.api.key:}")
    private String tavilyApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // ── Mapping compétence → emoji ───────────────────────────────────────────
    private static final Map<String, String> COMPETENCE_EMOJI = Map.ofEntries(
        Map.entry("phishing",            "🎣"),
        Map.entry("password",            "🔑"),
        Map.entry("mot de passe",        "🔑"),
        Map.entry("authentification",    "🔐"),
        Map.entry("chiffrement",         "🔒"),
        Map.entry("cryptographie",       "🔒"),
        Map.entry("réseau",              "🌐"),
        Map.entry("network",             "🌐"),
        Map.entry("firewall",            "🛡️"),
        Map.entry("malware",             "🦠"),
        Map.entry("virus",               "🦠"),
        Map.entry("ransomware",          "💀"),
        Map.entry("vulnérabilité",       "⚠️"),
        Map.entry("injection",           "💉"),
        Map.entry("ssl",                 "🔐"),
        Map.entry("https",               "🔐"),
        Map.entry("vpn",                 "🌐"),
        Map.entry("pentest",             "🔍"),
        Map.entry("audit",               "📋"),
        Map.entry("gdpr",                "📜"),
        Map.entry("rgpd",                "📜"),
        Map.entry("données personnelles","📜"),
        Map.entry("ingénierie sociale",  "🎭"),
        Map.entry("sauvegarde",          "💾"),
        Map.entry("mise à jour",         "🔄")
    );

    // ── Domaines sources ─────────────────────────────────────────────────────
    private static final List<String> DOMAINS_PRO = List.of(
        "owasp.org", "ssi.gouv.fr", "cert.ssi.gouv.fr", "nist.gov",
        "cnil.fr", "cybermalveillance.gouv.fr", "sans.org", "enisa.europa.eu",
        "nvd.nist.gov", "cve.mitre.org", "portswigger.net",
        "cheatsheetseries.owasp.org", "cloudsecurityalliance.org",
        "aws.amazon.com", "docs.microsoft.com", "crypto101.io",
        "cloudflare.com", "kaspersky.fr", "norton.com", "incibe.es"
    );

    private static final List<String> DOMAINS_ENFANT = List.of(
        "cybermalveillance.gouv.fr", "cnil.fr", "eduscol.education.fr",
        "pix.fr", "internet-sans-crainte.fr", "clemi.fr"
    );

    // ────────────────────────────────────────────────────────────────────────
    //  FIX #3 — NORMALISATION DES TAGS
    //  Convertit les tags camelCase / accents / majuscules du frontend
    //  en forme lisible minuscule pour la correspondance dans enrichTagQuery().
    //
    //  Exemples :
    //    "MotDePasse"         → "mot de passe"
    //    "ViePrivee"          → "vie privée"  (via mapping direct)
    //    "SocialEngineering"  → "ingénierie sociale"
    //    "Phishing"           → "phishing"
    //    "Réseau"             → "réseau"
    // ────────────────────────────────────────────────────────────────────────
    private static final Map<String, String> TAG_NORMALIZE_MAP;
    static {
        Map<String, String> m = new java.util.HashMap<>();
        // ── Mots de passe / Auth ──────────────────────────────────────────
        m.put("motdepasse",               "mot de passe");
        m.put("MotDePasse",               "mot de passe");
        m.put("password",                 "mot de passe");
        m.put("auth",                     "authentification");
        m.put("2fa",                      "authentification");
        m.put("mfa",                      "authentification");
        m.put("authentification",         "authentification");
        m.put("double authentification",  "authentification");
        // ── Vie privée / Données ─────────────────────────────────────────
        m.put("vieprivee",                "vie privée");
        m.put("vieprivée",                "vie privée");
        m.put("vie_privee",               "vie privée");
        m.put("vie privee",               "vie privée");
        m.put("donnéespersonnelles",      "données personnelles");
        m.put("donneespersonnelles",      "données personnelles");
        m.put("données personnelles",     "données personnelles");
        m.put("donnees personnelles",     "données personnelles");
        m.put("confidentialité",          "confidentialite");
        m.put("confidentialite",          "confidentialite");
        // ── Ingénierie sociale ───────────────────────────────────────────
        m.put("socialengineering",        "ingénierie sociale");
        m.put("socialeng",                "ingénierie sociale");
        m.put("social eng",               "ingénierie sociale");
        m.put("social eng.",              "ingénierie sociale");
        m.put("social-eng",               "ingénierie sociale");
        m.put("ingénieriesociale",        "ingénierie sociale");
        m.put("ingenierie sociale",       "ingénierie sociale");
        m.put("ingénierie sociale",       "ingénierie sociale");
        // ── Réglementation ───────────────────────────────────────────────
        m.put("réglementation",           "réglementation");
        m.put("reglementation",           "réglementation");
        m.put("conformité",               "réglementation");
        m.put("conformite",               "réglementation");
        m.put("rgpd",                     "réglementation");
        m.put("gdpr",                     "réglementation");
        m.put("nis2",                     "réglementation");
        // ── Fondamentaux ─────────────────────────────────────────────────
        m.put("fondamentaux",             "fondamentaux");
        m.put("fondamental",              "fondamentaux");
        m.put("bases",                    "fondamentaux");
        m.put("introduction",             "fondamentaux");
        m.put("cybersécurité générale",   "fondamentaux");
        m.put("cybersecurite generale",   "fondamentaux");
        // ── Menaces ──────────────────────────────────────────────────────
        m.put("menaces",                  "menaces");
        m.put("menacessecurite",          "menaces");
        m.put("threat",                   "menaces");
        m.put("attaque",                  "menaces");
        m.put("attaques",                 "menaces");
        // ── CIA / Triade ──────────────────────────────────────────────────
        m.put("cia",                      "cia");
        m.put("triade",                   "cia");
        m.put("triade cia",               "cia");
        m.put("triadeicia",               "cia");
        // ── Réseau / Web ─────────────────────────────────────────────────
        m.put("web",                      "web");
        m.put("websecurity",              "web");
        m.put("networksecurity",          "réseau");
        m.put("réseau",                   "réseau");
        m.put("reseau",                   "réseau");
        m.put("network",                  "réseau");
        m.put("sécuritéweb",              "web");
        m.put("securiteweb",              "web");
        // ── Endpoint ─────────────────────────────────────────────────────
        m.put("endpoint",                 "endpoint");
        m.put("edr",                      "endpoint");
        m.put("poste de travail",         "endpoint");
        // ── Data / Données ────────────────────────────────────────────────
        m.put("data",                     "données personnelles");
        m.put("données",                  "données personnelles");
        m.put("donnees",                  "données personnelles");
        // ── Cloud / Offensive / Vuln ─────────────────────────────────────
        m.put("cloudsecu",                "cloud");
        m.put("cloudsec",                 "cloud");
        m.put("cloud",                    "cloud");
        m.put("vulnmgmt",                 "vulnmgmt");
        m.put("offensivesecurity",        "offsec");
        m.put("offensivesec",             "offsec");
        // ── Forensic / Incident ──────────────────────────────────────────
        m.put("forensics",                "forensic");
        m.put("forensic",                 "forensic");
        m.put("incidentresponse",         "incident");
        m.put("incident",                 "incident");
        m.put("ir",                       "incident");
        // ── Respect / Cyberharcèlement ──────────────────────────────────
        m.put("respect",                  "respect");
        m.put("cyberharcelement",         "respect");
        m.put("harcelement",              "respect");
        m.put("bienveillance",            "respect");
        // ── Navigation ──────────────────────────────────────────────────
        m.put("navigation",               "navigation");
        m.put("surf",                     "navigation");
        m.put("internet",                 "navigation");
        m.put("navigationsecurisee",      "navigation");
        TAG_NORMALIZE_MAP = java.util.Collections.unmodifiableMap(m);
    }

    /**
     * FIX #3 — Normalise un tag frontend vers sa forme canonique.
     * Gère : camelCase → espaces, suppression accents pour lookup, mapping direct.
     */
    private String normalizeTag(String rawTag) {
        if (rawTag == null || rawTag.isBlank()) return "";

        // 1. Minuscule + trim
        String lower = rawTag.toLowerCase().trim();

        // 2. Mapping direct exact (couvre les tags simples : "fondamentaux", "cia", "menaces", "auth"...)
        if (TAG_NORMALIZE_MAP.containsKey(lower)) {
            return TAG_NORMALIZE_MAP.get(lower);
        }

        // 3. CamelCase → espaces sur le rawTag ORIGINAL (avant lowercase)
        //    ex: "MotDePasse" → "mot de passe", "SocialEng" → "social eng"
        String spaced = rawTag
            .replaceAll("([a-z])([A-Z])", "$1 $2")
            .replaceAll("_", " ")
            .toLowerCase()
            .trim();

        if (TAG_NORMALIZE_MAP.containsKey(spaced)) {
            return TAG_NORMALIZE_MAP.get(spaced);
        }

        // 4. Version sans accents pour le lookup
        String noAccent = spaced
            .replace("é", "e").replace("è", "e").replace("ê", "e")
            .replace("à", "a").replace("â", "a")
            .replace("ù", "u").replace("û", "u")
            .replace("î", "i").replace("ï", "i")
            .replace("ô", "o").replace("œ", "oe")
            .replace("ç", "c");

        if (TAG_NORMALIZE_MAP.containsKey(noAccent)) {
            return TAG_NORMALIZE_MAP.get(noAccent);
        }

        // 5. Lookup sans espaces/tirets/points (ex: "social eng." → "socialeng.")
        String noSpace = lower.replace(" ", "").replace("-", "").replace(".", "");
        if (TAG_NORMALIZE_MAP.containsKey(noSpace)) {
            return TAG_NORMALIZE_MAP.get(noSpace);
        }

        // 6. Retourner la version lowercase telle quelle (déjà utilisable par enrichTagQuery)
        return lower;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  POINT D'ENTRÉE PRINCIPAL
    // ────────────────────────────────────────────────────────────────────────

    public List<Map<String, Object>> searchResources(
            List<String> weakPoints,
            List<String> competenceTags,
            String userRole,
            String niveau) {

        if (!isApiAvailable()) {
            log.warn("[Tavily] Clé API absente — ressources statiques uniquement");
            return List.of();
        }

        boolean isChild = "ENFANT".equalsIgnoreCase(userRole);
        List<Map<String, Object>> allResources = new ArrayList<>();
        List<Map<String, Object>> allVideos    = new ArrayList<>();

        // Circuit-breaker : dès qu'un 432 est détecté, on stoppe tous les appels suivants
        final boolean[] quotaExceeded = {false};

        log.info("[Tavily] Recherche basée sur weakPoints={} profil={} niveau={}",
                competenceTags, userRole, niveau);

        // ── 1. 1 article + 1 vidéo PAR competenceTag ─────────────────────────
        if (competenceTags != null && !competenceTags.isEmpty()) {
            int tagsProcessed = 0;
            for (String tag : competenceTags) {
                if (tag == null || tag.isBlank()) continue;
                if (tagsProcessed >= MAX_TAGS) break;

                // FIX #3 : normaliser le tag avant utilisation
                String cleanTag = normalizeTag(tag);
                log.info("[Tavily] Tag {}/{} : '{}' (original='{}')", tagsProcessed + 1, MAX_TAGS, cleanTag, tag);

                // Article ciblé
                if (quotaExceeded[0]) break;
                try {
                    String articleQuery = buildTagArticleQuery(cleanTag, isChild, niveau);
                    List<Map<String, Object>> articles = searchArticles(articleQuery, isChild);
                    List<Map<String, Object>> slice =
                            articles.subList(0, Math.min(MAX_PER_TAG, articles.size()));
                    allResources.addAll(slice);
                    log.info("[Tavily] '{}' → {} article(s)", cleanTag, slice.size());
                } catch (Exception e) {
                    if (e.getMessage() != null && e.getMessage().contains("432")) {
                        quotaExceeded[0] = true;
                        log.warn("[Tavily] Quota dépassé — arrêt des appels API Tavily");
                    } else {
                        log.warn("[Tavily] Erreur article '{}' : {}", cleanTag, e.getMessage());
                    }
                }

                // Vidéo ciblée
                if (!quotaExceeded[0] && allVideos.size() < MAX_VIDEOS) {
                    try {
                        // FIX #1 : pas de "site:youtube.com" dans la query (doublon)
                        String videoQuery = buildTagVideoQuery(cleanTag, isChild);
                        List<Map<String, Object>> videos = searchVideos(videoQuery);
                        if (!videos.isEmpty()) {
                            allVideos.add(videos.get(0));
                            log.info("[Tavily] '{}' → vidéo ajoutée", cleanTag);
                        }
                    } catch (Exception e) {
                        if (e.getMessage() != null && e.getMessage().contains("432")) {
                            quotaExceeded[0] = true;
                            log.warn("[Tavily] Quota dépassé — arrêt des appels API Tavily");
                        } else {
                            log.warn("[Tavily] Erreur vidéo '{}' : {}", cleanTag, e.getMessage());
                        }
                    }
                }

                tagsProcessed++;
            }
        }

        // ── 2. Compléter avec weakPoints si < 3 articles ─────────────────────
        if (!quotaExceeded[0] && allResources.size() < 3 && weakPoints != null) {
            for (String point : weakPoints) {
                if (point == null || point.isBlank()) continue;
                String normalizedPoint = normalizeTag(point);
                String kw = extractKeywords(normalizedPoint);
                if (kw.isBlank()) continue;
                try {
                    String query = String.format("cybersécurité %s tutoriel guide %s",
                            kw, buildNiveauSuffix(isChild, niveau));
                    List<Map<String, Object>> results = searchArticles(query, isChild);
                    allResources.addAll(results.subList(0, Math.min(1, results.size())));
                    log.info("[Tavily] WeakPoint '{}' → {} résultat(s)", kw, results.size());
                } catch (Exception e) {
                    if (e.getMessage() != null && e.getMessage().contains("432")) {
                        quotaExceeded[0] = true;
                        log.warn("[Tavily] Quota dépassé — arrêt des appels API Tavily");
                        break;
                    } else {
                        log.warn("[Tavily] Erreur weakPoint '{}' : {}", point, e.getMessage());
                    }
                }
            }
        }

        // ── 3. Fallback vidéo statique ciblé si Tavily n'a rien retourné ─────
        //    On utilise les ressources statiques ciblées par tag plutôt qu'une
        //    requête générique qui ramènerait du hors-sujet.
        if (allVideos.isEmpty() && competenceTags != null) {
            List<Map<String, Object>> staticFallback = new ArrayList<>();
            for (String tag : competenceTags) {
                String cleanTag = normalizeTag(tag);
                enrichWithTaggedResources(staticFallback, cleanTag, isChild);
            }
            staticFallback.stream()
                .filter(r -> "video".equals(r.get("type")))
                .limit(MAX_VIDEOS)
                .forEach(allVideos::add);
        }

        // ── 4. Assembler, dédupliquer, limiter ───────────────────────────────
        List<Map<String, Object>> combined = interleaveResources(allResources, allVideos);
        List<Map<String, Object>> deduped  = deduplicateAndLimit(combined, MAX_TOTAL);

        log.info("[Tavily] Final : {} ressource(s) — {} articles, {} vidéos",
                deduped.size(),
                deduped.stream().filter(r -> !"video".equals(r.get("type"))).count(),
                deduped.stream().filter(r -> "video".equals(r.get("type"))).count());

        return deduped;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  CONSTRUCTION DES REQUÊTES
    // ────────────────────────────────────────────────────────────────────────

    private String buildTagArticleQuery(String competenceTag, boolean isChild, String niveau) {
        String niveauSuffix = buildNiveauSuffix(isChild, niveau);
        String enrichedTag  = enrichTagQuery(competenceTag);
        if (isChild) {
            return String.format("cybersécurité %s %s comprendre simple enfant", enrichedTag, niveauSuffix);
        } else {
            return String.format("cybersécurité %s %s documentation technique", enrichedTag, niveauSuffix);
        }
    }

    /**
     * FIX #1 — Suppression du préfixe "site:youtube.com" dans la query.
     * La restriction au domaine YouTube est déjà gérée par include_domains
     * dans searchVideos(). Le doublon site: + include_domains provoquait
     * des résultats vides car Tavily interprète site: comme filtre additionnel.
     */
    private String buildTagVideoQuery(String competenceTag, boolean isChild) {
        // Forcer le français explicitement dans la requête pour éviter les vidéos anglaises
        String channelHint = isChild
                ? "explication simple enfant animation cybersécurité français"
                : "tutoriel français cybersécurité explication fr";
        String enrichedTag = enrichTagQuery(competenceTag);
        return String.format("%s %s", enrichedTag, channelHint);
    }

    private String enrichTagQuery(String tag) {
        if (tag == null || tag.isBlank()) return "cybersécurité";
        String lower = tag.toLowerCase().trim();

        if (lower.contains("virus") || lower.contains("malware"))
            return "virus informatique malware logiciel malveillant protection";
        if (lower.contains("phishing") || lower.contains("hameçon") || lower.contains("hamecon"))
            return "phishing hameçonnage email frauduleux détection";
        if (lower.contains("password") || lower.contains("mot de passe") || lower.contains("motdepasse"))
            return "mot de passe sécurisé gestionnaire authentification";
        if (lower.contains("ransomware") || lower.contains("rançon") || lower.contains("rancon"))
            return "ransomware rançongiciel chiffrement données protection";
        if (lower.contains("firewall") || lower.contains("pare-feu") || lower.contains("parefeu"))
            return "firewall pare-feu réseau protection configuration";
        if (lower.contains("réseau") || lower.contains("reseau") || lower.contains("network"))
            return "réseau informatique sécurité protocoles TCP IP";
        if (lower.contains("chiffr") || lower.contains("encrypt") || lower.contains("cryptograph"))
            return "chiffrement cryptographie algorithme RSA AES";
        if (lower.contains("vpn"))
            return "VPN réseau privé virtuel tunnel chiffré navigation";
        if (lower.contains("sql") || lower.contains("injection"))
            return "injection SQL attaque base de données OWASP";
        if (lower.contains("xss") || lower.contains("cross-site") || lower.contains("crosssite"))
            return "XSS cross-site scripting attaque web OWASP";
        if (lower.contains("social") || lower.contains("ingénier") || lower.contains("ingenier"))
            return "ingénierie sociale manipulation psychologique attaque";
        if (lower.contains("rgpd") || lower.contains("gdpr"))
            return "RGPD GDPR données personnelles protection conformité CNIL";
        if (lower.contains("données") || lower.contains("donnees") || lower.contains("data"))
            return "protection données personnelles sécurité DLP chiffrement stockage";
        if (lower.contains("ssl") || lower.contains("tls") || lower.contains("https"))
            return "SSL TLS HTTPS certificat chiffrement web";
        if (lower.contains("pentest") || lower.contains("test intrusion") || lower.contains("testintrusion"))
            return "pentest test intrusion audit sécurité éthique";
        if (lower.contains("sauvegarde") || lower.contains("backup"))
            return "sauvegarde backup données récupération plan continuité";
        if (lower.contains("authentif") || lower.equals("auth") || lower.contains("2fa") || lower.contains("mfa"))
            return "authentification double facteur 2FA MFA sécurité";
        if (lower.contains("offsec") || lower.contains("offensive") || lower.contains("red team"))
            return "sécurité offensive pentest red team exploitation vulnérabilité";
        if (lower.contains("vulnmgmt") || lower.contains("vulnerability") || lower.contains("vulnérabilité") || lower.contains("vulnerabilite"))
            return "vulnerability management CVE CVSS patch zero-day exploit";
        if (lower.contains("cloudsec") || lower.contains("cloud"))
            return "cloud security AWS Azure GCP shared responsibility IAM misconfiguration";
        if (lower.contains("soc") || lower.contains("siem"))
            return "SOC security operations center SIEM threat detection incident response";
        if (lower.contains("iam") || lower.contains("identity"))
            return "IAM identity access management RBAC Zero Trust privilege";
        if (lower.contains("appsec") || lower.contains("devsecops"))
            return "application security AppSec DevSecOps SAST DAST OWASP secure coding";
        if (lower.contains("crypto"))
            return "cryptography RSA AES PKI certificates encryption key management";
        if (lower.equals("ir") || lower.contains("incident") || lower.contains("forensic"))
            return "incident response forensics CSIRT digital investigation cyber crisis";
        if (lower.contains("wifi") || lower.contains("wi-fi") || lower.contains("wireless"))
            return "sécurité WiFi WPA3 réseau sans fil attaque public";
        if (lower.contains("endpoint") || lower.contains("edr"))
            return "sécurité endpoint EDR protection poste travail antivirus MDM";
        if (lower.contains("web") || lower.contains("websecurity") || lower.contains("websec"))
            return "sécurité web OWASP XSS CSRF injections applications web";
        if (lower.contains("email") || lower.contains("messagerie") || lower.contains("mail"))
            return "sécurité email messagerie spam phishing SPF DKIM DMARC";
        if (lower.contains("confidentialit"))
            return "confidentialité données protection information sécurité";
        if (lower.contains("ctf") || lower.contains("capture the flag") || lower.contains("capturetheflag"))
            return "CTF capture the flag challenge cybersecurite writeup hacking";
        if (lower.contains("vie privée") || lower.contains("vieprivee") || lower.contains("vie_privee") || lower.contains("vieprivée"))
            return "vie privée protection données personnelles RGPD surveillance numérique";
        if (lower.contains("fondamentaux") || lower.contains("bases") || lower.equals("introduction"))
            return "fondamentaux cybersecurite bases sécurité informatique débutant";
        if (lower.contains("menaces") || lower.equals("threat") || lower.contains("attaque"))
            return "menaces cybersecurite attaques informatiques threat intelligence APT";
        if (lower.contains("réglementation") || lower.contains("reglementation") || lower.contains("conformité") || lower.contains("conformite"))
            return "réglementation cybersecurite conformité ISO27001 NIS2 ANSSI";
        // "cia" doit être vérifié après "social" pour éviter que "ingénierie sociale" → "cia" (pas de faux positif car "cia" ne se trouve pas dans "sociale")
        if (lower.equals("cia") || lower.contains("triade"))
            return "triade CIA confidentialité intégrité disponibilité sécurité information";

        if (lower.contains("respect") || lower.contains("harcel") || lower.contains("bienveillance"))
            return "cyberharcèlement respect numérique comportement en ligne signalement victime";
        if (lower.contains("navigation") || lower.contains("surf") || lower.equals("internet"))
            return "navigation sécurisée internet bonnes pratiques cookies HTTPS vie privée";

        return tag + " cybersécurité";
    }

    private String buildNiveauSuffix(boolean isChild, String niveau) {
        if (isChild) return "enfant débutant simple comprendre";
        return switch (niveau != null ? niveau.toUpperCase() : "") {
            case "EXPERT"        -> "avancé expert technique approfondi";
            case "INTERMEDIAIRE" -> "intermédiaire pratique guide";
            default              -> "débutant introduction guide pratique";
        };
    }

    // ────────────────────────────────────────────────────────────────────────
    //  APPELS API TAVILY
    // ────────────────────────────────────────────────────────────────────────

    /**
     * FIX #2 — searchArticles : les domaines sont passés en "include_domains"
     * standard. Si Tavily ne trouve rien dans ces domaines, on retente sans
     * restriction de domaine pour garantir au moins un résultat par tag.
     */
    private List<Map<String, Object>> searchArticles(String query, boolean isChild) throws Exception {
        // Tentative 1 : avec domaines restreints
        ObjectNode body = buildTavilyRequest(query, 3, false, "advanced");
        ArrayNode includeDomains = body.putArray("include_domains");
        List<String> domains = isChild ? DOMAINS_ENFANT : DOMAINS_PRO;
        domains.forEach(includeDomains::add);

        List<Map<String, Object>> results = callTavily(body, "article");

        // FIX #2 : fallback sans restriction si résultat vide
        if (results.isEmpty()) {
            log.info("[Tavily] Aucun résultat avec domaines restreints → tentative sans restriction");
            ObjectNode bodyOpen = buildTavilyRequest(query, 3, false, "advanced");
            results = callTavily(bodyOpen, "article");
        }

        return results;
    }

    /**
     * FIX #1 — searchVideos : include_domains restreint à YouTube.
     * La query ne doit PAS contenir "site:youtube.com" (cf. buildTagVideoQuery).
     */
    private List<Map<String, Object>> searchVideos(String query) throws Exception {
        // Recherche limitée à 5 résultats pour avoir plus de choix à filtrer
        ObjectNode body = buildTavilyRequest(query, 5, false, "basic");
        body.put("country", "fr");
        ArrayNode includeDomains = body.putArray("include_domains");
        includeDomains.add("youtube.com");
        includeDomains.add("youtu.be");
        // Filtre langue française côté parsing via isEnglishOnly()
        List<Map<String, Object>> results = callTavily(body, "video");
        // Prioriser les vidéos françaises, rejeter celles 100% anglaises
        List<Map<String, Object>> frenchFirst = results.stream()
            .filter(r -> !isEnglishOnlyTitle((String) r.get("title")))
            .collect(java.util.stream.Collectors.toList());
        return frenchFirst.isEmpty() ? results : frenchFirst;
    }

    private ObjectNode buildTavilyRequest(String query, int maxResults,
                                           boolean includeAnswer, String searchDepth) {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("query",               query);
        body.put("search_depth",        searchDepth);
        body.put("max_results",         maxResults);
        body.put("include_answer",      includeAnswer);
        body.put("include_raw_content", false);
        body.put("include_images",      false);
        return body;
    }

    private List<Map<String, Object>> callTavily(ObjectNode body, String forcedType) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + tavilyApiKey);
        HttpEntity<String> entity = new HttpEntity<>(
                objectMapper.writeValueAsString(body), headers);
        ResponseEntity<String> response =
                restTemplate.postForEntity(TAVILY_URL, entity, String.class);
        return parseTavilyResponse(response.getBody(), forcedType);
    }

    // ────────────────────────────────────────────────────────────────────────
    //  PARSING
    // ────────────────────────────────────────────────────────────────────────

    private boolean isOffTopic(String title, String url) {
        String t = title.toLowerCase();
        String u = url.toLowerCase();
        List<String> offTopicKeywords = List.of(
            "rustdesk", "teamviewer", "anydesk", "remote desktop",
            "minecraft", "fortnite", "gaming", "recette", "cuisine",
            "immobilier", "voiture", "automobile", "météo", "sport",
            "netflix", "disney", "amazon prime", "streaming",
            "self-hosted tuto", "contrôle total de vos pc",
            "synology", "proxmox setup", "homelab", "nas setup",
            "collectivités locales", "référentiel de compétences",
            "obligations et responsabilités", "instruction interministérielle",
            "violations de données dans l'éducation", "régime de responsabilité pénale",
            "marchés publics", "délibération cnil"
        );
        for (String kw : offTopicKeywords) {
            if (t.contains(kw) || u.contains(kw)) return true;
        }
        if (u.contains("celex") || u.contains("eur-lex") || u.contains("qid=")) return true;
        return false;
    }

    /**
     * Retourne true si le titre est manifestement en anglais (pas de mots français).
     * Utilisé pour déprioritiser les vidéos YouTube en anglais.
     */
    private boolean isEnglishOnlyTitle(String title) {
        if (title == null || title.isBlank()) return false;
        String t = title.toLowerCase();
        // Mots français fréquents dans les titres cybersécurité
        List<String> frenchMarkers = List.of(
            "comment", "sécurité", "securite", "comprendre", "protéger",
            "protection", "tutoriel", "guide", "cours", "formation",
            "expliqu", "français", "france", "sensibilisation", "introduction",
            "tout savoir", "c'est quoi", "qu'est", "votre", "notre", "les ",
            "des ", "une ", "pour ", "avec ", "sur ", "dans ", "par ", "et "
        );
        for (String marker : frenchMarkers) {
            if (t.contains(marker)) return false;
        }
        // Mots typiquement anglais qui signalent une vidéo anglophone
        List<String> englishMarkers = List.of(
            " the ", " and ", " how ", " what ", " why ", " for ",
            "explained", "tutorial", "basics", "series", "episode",
            "hacking cons", "appsec", "conference", "talk ",
            "safety tips", "for kids", "your security", "your data",
            "tips for", "beginners guide", "step by step", "learn how"
        );
        int englishCount = 0;
        for (String marker : englishMarkers) {
            if (t.contains(marker)) englishCount++;
        }
        return englishCount >= 1;
    }

    private List<Map<String, Object>> parseTavilyResponse(String json, String forcedType) {
        List<Map<String, Object>> resources = new ArrayList<>();
        try {
            JsonNode root    = objectMapper.readTree(json);
            JsonNode results = root.path("results");
            if (!results.isArray()) return resources;

            for (JsonNode result : results) {
                String title   = result.path("title").asText("").trim();
                String url     = result.path("url").asText("").trim();
                String content = result.path("content").asText("").trim();
                double score   = result.path("score").asDouble(0.0);

                if (title.isBlank() || url.isBlank()) continue;
                if (score < MIN_SCORE) continue;
                if (isOffTopic(title, url)) continue;

                Map<String, Object> resource = new LinkedHashMap<>();
                resource.put("title",       truncate(title, 90));
                resource.put("url",         url);
                resource.put("description", truncate(cleanDescription(content), 180));
                resource.put("source",      extractDomain(url));
                resource.put("emoji",       inferEmoji(title, url));

                String type    = "video".equals(forcedType) ? "video" : inferType(url, title);
                String videoId = "video".equals(type) ? extractYoutubeVideoId(url) : null;

                resource.put("type",    type);
                resource.put("videoId", videoId);
                resources.add(resource);
            }
        } catch (Exception e) {
            log.warn("[Tavily] Erreur parsing : {}", e.getMessage());
        }
        return resources;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  FALLBACKS STATIQUES
    // ────────────────────────────────────────────────────────────────────────

    public List<Map<String, Object>> buildStaticResources(boolean isChild, List<String> rawTags) {
        // ── 1. Ressources ciblées par tag EN PREMIER (priorité maximale) ──────
        List<Map<String, Object>> taggedRes = new ArrayList<>();
        if (rawTags != null) {
            for (String rawTag : rawTags) {
                String normalizedTag = normalizeTag(rawTag);
                enrichWithTaggedResources(taggedRes, normalizedTag, isChild);
            }
        }

        // ── 2. Génériques en complément UNIQUEMENT si les tags n'ont pas suffi ──
        List<Map<String, Object>> genericRes = new ArrayList<>();
        if (isChild) {
            genericRes.add(resource("🎬", "Micode — C'est quoi le hacking ?", "video",
                    "Vidéo ludique pour comprendre la cybersécurité",
                    "https://www.youtube.com/watch?v=6Z9gdDCBIMI", "6Z9gdDCBIMI"));
            genericRes.add(resource("📄", "Cybermalveillance.gouv.fr — Conseils pour les jeunes", "article",
                    "Guide officiel de sensibilisation pour les jeunes",
                    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/jeunes", null));
            genericRes.add(resource("🎮", "CNIL — Vie privée et données personnelles", "cours",
                    "Ressources éducatives sur la protection des données pour les enfants",
                    "https://www.cnil.fr/fr/les-jeunes", null));
            genericRes.add(resource("🎬", "Internet sans crainte — Vidéos éducatives", "video",
                    "Séries de vidéos pour apprendre la sécurité en ligne",
                    "https://www.youtube.com/@InternetSansCrainte", null));
        } else {
            genericRes.add(resource("📄", "ANSSI — Guides et recommandations", "article",
                    "Guides officiels de l'ANSSI sur la sécurité des systèmes d'information",
                    "https://www.ssi.gouv.fr/guide/", null));
            genericRes.add(resource("📄", "OWASP Top 10", "article",
                    "Les 10 risques de sécurité les plus critiques pour les applications web",
                    "https://owasp.org/www-project-top-ten/", null));
            genericRes.add(resource("🎬", "NetworkChuck — Cybersecurity Basics", "video",
                    "Tutoriels pratiques en cybersécurité pour professionnels",
                    "https://www.youtube.com/watch?v=3Kq1MIfTWCE", "3Kq1MIfTWCE"));
            genericRes.add(resource("🎓", "TryHackMe — Labs pratiques", "cours",
                    "Environnements virtuels guidés pour pratiquer la cybersécurité",
                    "https://tryhackme.com", null));
            genericRes.add(resource("📄", "NIST Cybersecurity Framework", "article",
                    "Framework de référence pour la gestion des risques cybersécurité",
                    "https://www.nist.gov/cyberframework", null));
        }

        // ── 3. Assembler : ciblées d'abord, génériques en remplissage ──────────
        List<Map<String, Object>> combined = new ArrayList<>(taggedRes);
        combined.addAll(genericRes);

        return deduplicateAndLimit(combined, MAX_TOTAL);
    }

    /**
     * FIX #4 — Enrichissement statique par tag normalisé.
     * Les tags arrivent maintenant déjà normalisés via normalizeTag(),
     * ce qui garantit que "MotDePasse" → "mot de passe" → match correct.
     */
    private void enrichWithTaggedResources(
            List<Map<String, Object>> res,
            String tag,
            boolean isChild) {

        if (tag == null || tag.isBlank()) return;
        String t = tag.toLowerCase();

        if (t.contains("phishing") || t.contains("hameçon") || t.contains("mail")) {
            res.add(resource("🎣", "Phishing / Hameçonnage — Cybermalveillance.gouv.fr", "video",
                    "Campagne officielle de sensibilisation contre le phishing",
                    "https://www.youtube.com/watch?v=meFcz_DZKdE", "meFcz_DZKdE"));
            if (!isChild)
                res.add(resource("📄", "ANSSI — Phishing : comment s'en protéger", "article",
                        "Guide officiel ANSSI sur la protection contre le phishing",
                        "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/actualites/hameconnage-phishing", null));

        } else if (t.contains("password") || t.contains("mot de passe") || t.contains("motdepasse") || t.contains("motde") || t.contains("authentif")) {
            res.add(resource("🔑", "Sensibilisation cybersécurité : Mot de passe", "video",
                    "Bonnes pratiques pour créer et gérer ses mots de passe",
                    "https://www.youtube.com/watch?v=cvKmk_JySRQ", "cvKmk_JySRQ"));
            res.add(resource("📄", "CNIL — Mots de passe : bonnes pratiques", "article",
                    "Recommandations officielles sur la gestion des mots de passe",
                    "https://www.cnil.fr/fr/les-conseils-de-la-cnil-pour-un-bon-mot-de-passe", null));

        } else if (t.contains("virus") || t.contains("malware") || t.contains("ransomware")) {
            res.add(resource("🦠", "Les rançongiciels (Ransomware) — Cybermalveillance.gouv.fr", "video",
                    "Comprendre les rançongiciels et comment s'en protéger",
                    "https://www.youtube.com/watch?v=i2SRKqILdh0", "i2SRKqILdh0"));
            res.add(resource("📄", "Cybermalveillance — Les logiciels malveillants", "article",
                    "Guide complet sur les logiciels malveillants : types, risques, protection",
                    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/logiciels-malveillants-malware", null));

        } else if (t.contains("réseau") || t.contains("reseau") || t.contains("network") || t.contains("vpn")) {
            res.add(resource("🌐", "Comment fonctionne un VPN ?", "video",
                    "Explication claire du fonctionnement des VPN",
                    "https://www.youtube.com/watch?v=_wQTRMBAvzg", "_wQTRMBAvzg"));
            if (!isChild)
                res.add(resource("📄", "ANSSI — Sécurité des réseaux", "article",
                        "Recommandations ANSSI sur la sécurisation des réseaux",
                        "https://www.ssi.gouv.fr/guide/recommandations-pour-la-securisation-des-reseaux-wifi/", null));

        } else if (t.contains("chiffr") || t.contains("encrypt") || t.contains("cryptograph")) {
            res.add(resource("🔒", "Le chiffrement expliqué", "video",
                    "Comprendre le chiffrement et son importance pour la sécurité",
                    "https://www.youtube.com/watch?v=AQDCe585Lnc", "AQDCe585Lnc"));

        } else if (t.contains("social") || t.contains("ingénier") || t.contains("ingenier")) {
            res.add(resource("🎭", "L'ingénierie sociale — Minute RGPD", "video",
                    "Comprendre les techniques de manipulation utilisées par les pirates",
                    "https://www.youtube.com/watch?v=1rCUAP8QpQQ", "1rCUAP8QpQQ"));

        } else if (t.contains("injection") || t.contains("sql") || t.contains("xss") || t.contains("crosssite")) {
            if (!isChild) {
                res.add(resource("💉", "OWASP — Injections SQL et XSS", "article",
                        "Documentation OWASP sur les injections et vulnérabilités web",
                        "https://owasp.org/www-community/attacks/SQL_Injection", null));
                res.add(resource("🎬", "Injection SQL expliquée", "video",
                        "Comprendre les attaques par injection SQL",
                        "https://www.youtube.com/watch?v=ciNHn38EyRc", "ciNHn38EyRc"));
            }

        } else if (t.contains("rgpd") || t.contains("gdpr") || t.contains("données") || t.contains("donnees") || t.contains("données personnelles") || t.equals("data")) {
            res.add(resource("📜", "CNIL — Comprendre le RGPD", "article",
                    "Tout comprendre sur le RGPD et la protection des données",
                    "https://www.cnil.fr/fr/rgpd-de-quoi-parle-t-on", null));

        } else if (t.contains("endpoint") || t.contains("edr") || t.contains("poste de travail")) {
            res.add(resource("🖥️", "Cybersécurité efficace — EDR et protection des endpoints", "video",
                    "Comprendre la sécurité endpoint, EDR et la protection des postes",
                    "https://www.youtube.com/watch?v=Db0El9Ehnnk", "Db0El9Ehnnk"));
            if (!isChild)
                res.add(resource("📄", "ANSSI — Sécurisation des postes de travail", "article",
                        "Guide ANSSI sur la protection des postes de travail",
                        "https://www.ssi.gouv.fr/guide/recommandations-relatives-a-la-securite-des-systemes-dinformation-essentiels/", null));

        } else if (t.equals("web") || t.contains("sécurité web") || t.contains("securite web") || t.contains("websec")) {
            res.add(resource("🌐", "OWASP Top 10 — Le référentiel sécurité web", "video",
                    "Les 10 vulnérabilités web les plus critiques expliquées",
                    "https://www.youtube.com/watch?v=qHEuZG1OcRs", "qHEuZG1OcRs"));
            if (!isChild)
                res.add(resource("📄", "OWASP Top 10 — Sécurité des applications web", "article",
                        "Les 10 risques de sécurité les plus critiques pour les applications web",
                        "https://owasp.org/www-project-top-ten/", null));

        } else if (t.contains("firewall") || t.contains("pare-feu") || t.contains("parefeu")) {
            res.add(resource("🛡️", "Firewall : à quoi ça sert ?", "video",
                    "Comprendre le rôle et le fonctionnement d'un pare-feu",
                    "https://www.youtube.com/watch?v=kDEX1HXybrU", "kDEX1HXybrU"));

        } else if (t.contains("sauvegarde") || t.contains("backup")) {
            res.add(resource("💾", "Règle 3-2-1 de sauvegarde", "article",
                    "La stratégie de sauvegarde 3-2-1 pour protéger vos données",
                    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/sauvegarde-informatique", null));

        } else if (t.contains("iam") || t.contains("identity") || t.contains("access")) {
            res.add(resource("🪪", "IAM — Gestion des identités et des accès", "video",
                    "Comprendre l'IAM, RBAC, Zero Trust et le contrôle d'accès",
                    "https://www.youtube.com/watch?v=Fcyc92gosYo", "Fcyc92gosYo"));
            res.add(resource("📄", "NIST — Identity & Access Management", "article",
                    "Guide NIST sur la gestion des identités et des accès",
                    "https://www.nist.gov/identity-access-management", null));

        } else if (t.contains("appsec") || t.contains("devsecops") || t.contains("sast")) {
            res.add(resource("🛠️", "DevSecOps — Intégrer la sécurité dans le développement", "video",
                    "Comment appliquer AppSec, SAST, DAST dans le cycle DevSecOps",
                    "https://www.youtube.com/watch?v=nrhxNNH5lt0", "nrhxNNH5lt0"));
            res.add(resource("📄", "PortSwigger Web Security Academy — AppSec", "article",
                    "Cours gratuits et labs sur la sécurité applicative web",
                    "https://portswigger.net/web-security", null));

        } else if (t.contains("crypto")) {
            res.add(resource("🔐", "Cryptographie — RSA, AES et PKI expliqués", "video",
                    "Comprendre les algorithmes de chiffrement et l'infrastructure PKI",
                    "https://www.youtube.com/watch?v=AQDCe585Lnc", "AQDCe585Lnc"));
            res.add(resource("📄", "Cloudflare — How does cryptography work?", "article",
                    "Explication claire des mécanismes cryptographiques modernes",
                    "https://www.cloudflare.com/learning/ssl/what-is-encryption/", null));

        } else if (t.contains("email") || t.contains("messagerie") || t.contains("mail")) {
            res.add(resource("📧", "Sécuriser sa messagerie — SPF, DKIM, DMARC", "video",
                    "Configurer SPF, DKIM et DMARC pour sécuriser ses emails",
                    "https://www.youtube.com/watch?v=YSBtKPsEWYs", "YSBtKPsEWYs"));
            res.add(resource("📄", "ANSSI — Sécurité de la messagerie électronique", "article",
                    "Guide ANSSI sur la sécurisation des services de messagerie",
                    "https://www.ssi.gouv.fr/guide/recommandations-pour-la-securisation-des-systemes-de-messagerie/", null));

        } else if (t.contains("soc") || t.contains("siem")) {
            res.add(resource("🖥️", "SOC — Security Operations Center expliqué", "video",
                    "Fonctionnement d'un SOC, SIEM et détection des incidents",
                    "https://www.youtube.com/watch?v=BIvHOGkAI0A", "BIvHOGkAI0A"));
            res.add(resource("📄", "ANSSI — Détection des incidents de sécurité", "article",
                    "Recommandations ANSSI sur la détection et la réponse aux incidents",
                    "https://www.ssi.gouv.fr/guide/detection-des-incidents-de-securite/", null));

        } else if (t.contains("offsec") || t.contains("pentest") || t.contains("offensive")) {
            res.add(resource("⚔️", "Ethical Hacking — Introduction au pentest", "video",
                    "Bases du hacking éthique et des tests d'intrusion",
                    "https://www.youtube.com/watch?v=3Kq1MIfTWCE", "3Kq1MIfTWCE"));
            res.add(resource("🎓", "TryHackMe — Offensive Security Path", "cours",
                    "Parcours guidé pour apprendre la sécurité offensive",
                    "https://tryhackme.com/path/outline/offensivepentesting", null));

        } else if (t.contains("cloud") || t.contains("cloudsec")) {
            res.add(resource("☁️", "Sécurité Cloud — AWS, Azure, GCP", "video",
                    "Les fondamentaux de la sécurité dans les environnements cloud",
                    "https://www.youtube.com/watch?v=M988_fsOSWo", "M988_fsOSWo"));
            res.add(resource("📄", "Cloud Security Alliance — Guide CSA", "article",
                    "Bonnes pratiques de sécurité cloud selon la CSA",
                    "https://cloudsecurityalliance.org/research/guidance/", null));

        } else if (t.contains("vulnmgmt") || t.contains("vulnérabilité") || t.contains("vulnerabilite") || t.contains("cve")) {
            res.add(resource("🔍", "Gestion des vulnérabilités — CVE et patch management", "video",
                    "Comprendre CVE, CVSS et la gestion du cycle de vie des vulnérabilités",
                    "https://www.youtube.com/watch?v=IXOTsY5E2Y4", "IXOTsY5E2Y4"));
            res.add(resource("📄", "NVD — National Vulnerability Database", "article",
                    "Base de données officielle des vulnérabilités CVE connues",
                    "https://nvd.nist.gov/", null));

        } else if (t.contains("ir") || t.contains("incident") || t.contains("forensic")) {
            res.add(resource("🚨", "Incident Response — Réagir à une cyberattaque", "video",
                    "Processus de réponse aux incidents et investigation numérique",
                    "https://www.youtube.com/watch?v=ZLqiuFrGCmk", "ZLqiuFrGCmk"));
            res.add(resource("📄", "ANSSI — Gestion de crise cyber", "article",
                    "Guide ANSSI sur l'organisation de la réponse aux incidents cyber",
                    "https://www.ssi.gouv.fr/guide/organiser-un-exercice-de-gestion-de-crise-cyber/", null));

        } else if (t.contains("vie privée") || t.contains("vieprivee") || t.contains("vie_privee")) {
            res.add(resource("🔏", "RGPD et protection des données — réagir à une violation", "video",
                    "Comment réagir en cas de violation de données personnelles",
                    "https://www.youtube.com/watch?v=51PVUsor9O8", "51PVUsor9O8"));
            res.add(resource("📄", "CNIL — Vos droits sur vos données", "article",
                    "Comprendre et exercer vos droits en matière de données personnelles",
                    "https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles", null));

        } else if (t.contains("confidentialit")) {
            res.add(resource("🔒", "Confidentialité et protection de l'information", "article",
                    "Les principes de confidentialité et leur application en cybersécurité",
                    "https://www.cnil.fr/fr/securite-chiffrement", null));

        } else if (t.contains("fondamentaux") || t.contains("bases") || t.contains("introduction")) {
            res.add(resource("📚", "Cybersécurité et protection des données — introduction", "video",
                    "Introduction aux concepts clés de la sécurité informatique",
                    "https://www.youtube.com/watch?v=EPlg3CMwc7k", "EPlg3CMwc7k"));
            res.add(resource("📄", "ANSSI — Sécurité numérique pour tous", "article",
                    "Guide d'introduction à la cybersécurité par l'ANSSI",
                    "https://www.ssi.gouv.fr/administration/formations/", null));

        } else if (t.contains("menaces") || t.contains("threat") || t.contains("attaque")) {
            res.add(resource("⚠️", "Panorama des cybermenaces", "article",
                    "Tour d'horizon des principales menaces cyber actuelles",
                    "https://www.cert.ssi.gouv.fr/", null));

        } else if (t.contains("réglementation") || t.contains("reglementation") || t.contains("conformité")) {
            res.add(resource("📜", "NIS2 et réglementation cybersécurité en Europe", "article",
                    "Les obligations réglementaires en matière de cybersécurité",
                    "https://www.ssi.gouv.fr/actualite/directive-nis-2/", null));

        } else if (t.contains("cia") || t.contains("triade")) {
            res.add(resource("🏛️", "La triade CIA expliquée", "video",
                    "Confidentialité, Intégrité, Disponibilité — les piliers de la sécurité",
                    "https://www.youtube.com/watch?v=_8_pcWqFGqc", "_8_pcWqFGqc"));

        } else if (t.contains("wifi") || t.contains("wi-fi") || t.contains("wireless")) {
            res.add(resource("📡", "Sécuriser son réseau WiFi", "video",
                    "Comment protéger son réseau WiFi contre les attaques",
                    "https://www.youtube.com/watch?v=2_0dYKsigp8", "2_0dYKsigp8"));

        } else if (t.contains("ctf") || t.contains("capture the flag")) {
            res.add(resource("🚩", "Débuter en CTF — Capture The Flag", "video",
                    "Introduction aux CTF et comment s'entraîner en cybersécurité",
                    "https://www.youtube.com/watch?v=3tHfmAP4M2k", "3tHfmAP4M2k"));
            res.add(resource("📄", "Capture The Flag for Beginners | CSNP", "article",
                    "Guide complet pour débuter les compétitions CTF en cybersécurité",
                    "https://www.csnp.org/post/capture-the-flag-ctf-for-beginners", null));

        } else if (t.contains("respect") || t.contains("harcel") || t.contains("bienveillance")) {
            res.add(resource("🤝", "Cyberharcèlement — Comment réagir ?", "video",
                    "Comprendre et agir contre le cyberharcèlement en ligne",
                    "https://www.youtube.com/watch?v=7tGVaCvqJ1s", "7tGVaCvqJ1s"));
            res.add(resource("📄", "Cybermalveillance — Cyberharcèlement : que faire ?", "article",
                    "Guide officiel pour reconnaître et signaler le cyberharcèlement",
                    "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/cyberharcelement", null));

        } else if (t.contains("navigation") || t.contains("surf") || t.equals("internet")) {
            res.add(resource("🌐", "Navigation sécurisée sur Internet", "video",
                    "Bonnes pratiques pour naviguer en toute sécurité sur le web",
                    "https://www.youtube.com/watch?v=aO858HyFbKI", "aO858HyFbKI"));
            res.add(resource("📄", "CNIL — Naviguer en toute sécurité", "article",
                    "Conseils officiels pour une navigation sécurisée et respectueuse de la vie privée",
                    "https://www.cnil.fr/fr/naviguer-en-toute-securite", null));
        }
    }

    // ────────────────────────────────────────────────────────────────────────
    //  HELPERS
    // ────────────────────────────────────────────────────────────────────────

    private String extractYoutubeVideoId(String url) {
        if (url == null) return null;
        try {
            if (url.contains("youtube.com/watch")) {
                for (String part : url.split("[?&]"))
                    if (part.startsWith("v=")) return part.substring(2);
            } else if (url.contains("youtu.be/")) {
                return url.split("youtu.be/")[1].split("[?&#]")[0];
            } else if (url.contains("youtube.com/embed/")) {
                return url.split("youtube.com/embed/")[1].split("[?&#]")[0];
            }
        } catch (Exception e) {
            log.debug("[Tavily] Impossible d'extraire videoId de : {}", url);
        }
        return null;
    }

    private String inferType(String url, String title) {
        String combined = (url + " " + title).toLowerCase();
        if (combined.contains("youtube") || combined.contains("youtu.be")
                || combined.contains("video") || combined.contains("tuto"))
            return "video";
        if (combined.contains("cours") || combined.contains("formation")
                || combined.contains("course") || combined.contains("learn")
                || combined.contains("tryhackme") || combined.contains("hackthebox"))
            return "cours";
        return "article";
    }

    private String inferEmoji(String title, String url) {
        String combined = (title + " " + url).toLowerCase();
        for (Map.Entry<String, String> entry : COMPETENCE_EMOJI.entrySet())
            if (combined.contains(entry.getKey())) return entry.getValue();
        if (combined.contains("youtube") || combined.contains("video")) return "🎬";
        if (combined.contains("cours")   || combined.contains("learn"))  return "🎓";
        return "🔐";
    }

    private String extractDomain(String url) {
        try {
            String domain = url.replaceFirst("https?://", "").split("/")[0];
            return domain.startsWith("www.") ? domain.substring(4) : domain;
        } catch (Exception e) {
            return url;
        }
    }

    private String extractKeywords(String text) {
        if (text == null || text.isBlank()) return "";
        Set<String> stopWords = Set.of(
                "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou",
                "en", "dans", "sur", "par", "pour", "avec", "sans", "plus",
                "est", "sont", "avoir", "être", "ne", "pas", "que", "qui", "se",
                "a", "au", "aux", "il", "elle", "ils", "elles");
        String[] words = text.toLowerCase()
                .replaceAll("[^a-zàâçéèêëîïôûùüÿœæ0-9 ]", " ")
                .split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (String w : words) {
            if (w.length() > 3 && !stopWords.contains(w)) {
                if (!sb.isEmpty()) sb.append(" ");
                sb.append(w);
            }
        }
        String[] kws = sb.toString().split("\\s+");
        return String.join(" ", Arrays.copyOf(kws, Math.min(kws.length, 5)));
    }

    private List<Map<String, Object>> interleaveResources(
            List<Map<String, Object>> articles,
            List<Map<String, Object>> videos) {
        List<Map<String, Object>> result = new ArrayList<>();
        int ai = 0, vi = 0;
        while (ai < articles.size() || vi < videos.size()) {
            if (ai < articles.size()) result.add(articles.get(ai++));
            if (ai < articles.size()) result.add(articles.get(ai++));
            if (vi < videos.size())   result.add(videos.get(vi++));
        }
        return result;
    }

    private List<Map<String, Object>> deduplicateAndLimit(
            List<Map<String, Object>> resources, int max) {
        Set<String> seenUrls = new LinkedHashSet<>();
        List<Map<String, Object>> unique = new ArrayList<>();
        for (Map<String, Object> r : resources) {
            String url = (String) r.get("url");
            if (url != null && seenUrls.add(url)) {
                unique.add(r);
                if (unique.size() >= max) break;
            }
        }
        return unique;
    }

    private Map<String, Object> resource(
            String emoji, String title, String type,
            String description, String url, String videoId) {
        Map<String, Object> r = new LinkedHashMap<>();
        r.put("emoji",       emoji);
        r.put("title",       title);
        r.put("type",        type);
        r.put("description", description);
        r.put("url",         url);
        r.put("videoId",     videoId);
        r.put("source",      extractDomain(url));
        return r;
    }

    private String cleanDescription(String text) {
        if (text == null || text.isBlank()) return text;
        text = URI_PATTERN.matcher(text).replaceAll("").trim();
        text = QID_PATTERN.matcher(text).replaceAll("").trim();
        text = HEADER_PATTERN.matcher(text).replaceAll("").trim();
        text = METADATA_PATTERN.matcher(text).replaceAll("").trim();
        return text;
    }

    private String truncate(String text, int maxLen) {
        if (text == null) return "";
        return text.length() <= maxLen ? text : text.substring(0, maxLen - 3) + "...";
    }

    private boolean isApiAvailable() {
        return tavilyApiKey != null && !tavilyApiKey.isBlank()
                && !tavilyApiKey.equals("YOUR_TAVILY_API_KEY");
    }
}



































































































































































































































































































































































