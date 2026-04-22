package com.example.demo.controller;

import com.example.demo.entity.UserAnswer;
import com.example.demo.entity.Score;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.UserAnswerRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/recommendations")
public class RecommandationController {

    private final UserAnswerRepository userAnswerRepository;
    private final ScoreRepository scoreRepository;

    public RecommandationController(UserAnswerRepository userAnswerRepository,
                                     ScoreRepository scoreRepository) {
        this.userAnswerRepository = userAnswerRepository;
        this.scoreRepository = scoreRepository;
    }

    // ── Ressources par tag : { label, youtubeUrl, sourceUrl, sourceLabel } ──
    private static final Map<String, Map<String, String>> TAG_RESOURCES = new LinkedHashMap<>();
    static {
        TAG_RESOURCES.put("MotDePasse", Map.of(
            "label",       "Mots de passe",
            "emoji",       "🔑",
            "youtubeId",   "aEmXMmWkPeU",
            "youtubeTitle","Comment créer un mot de passe fort ?",
            "sourceUrl",   "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/mots-de-passe",
            "sourceLabel", "Cybermalveillance.gouv.fr",
            "tip",         "Utilise une phrase secrète : prends la 1ère lettre de chaque mot et ajoute des chiffres et symboles."
        ));
        TAG_RESOURCES.put("Phishing", Map.of(
            "label",       "Phishing",
            "emoji",       "🎣",
            "youtubeId",   "Y7zNlEMDmk4",
            "youtubeTitle","C'est quoi le phishing ?",
            "sourceUrl",   "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/hameconnage-phishing",
            "sourceLabel", "Cybermalveillance.gouv.fr",
            "tip",         "Vérifie toujours l'adresse email de l'expéditeur et ne clique jamais sur un lien suspect."
        ));
        TAG_RESOURCES.put("Reseau", Map.of(
            "label",       "Sécurité Réseau",
            "emoji",       "🌐",
            "youtubeId",   "S7MNX_UD7vY",
            "youtubeTitle","La sécurité des réseaux expliquée",
            "sourceUrl",   "https://www.cnil.fr/fr/securite-les-bons-reflexes",
            "sourceLabel", "CNIL.fr",
            "tip",         "Évite les Wi-Fi publics pour les opérations sensibles. Utilise un VPN si nécessaire."
        ));
        TAG_RESOURCES.put("Virus", Map.of(
            "label",       "Virus & Malware",
            "emoji",       "🦠",
            "youtubeId",   "n8mbzU0X2nQ",
            "youtubeTitle","Comment fonctionne un virus informatique ?",
            "sourceUrl",   "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/logiciels-malveillants-malware",
            "sourceLabel", "Cybermalveillance.gouv.fr",
            "tip",         "Installe un antivirus, mets-le à jour régulièrement et ne télécharge que depuis des sources officielles."
        ));
        TAG_RESOURCES.put("Confidentialite", Map.of(
            "label",       "Confidentialité",
            "emoji",       "🔒",
            "youtubeId",   "fjOHQMlKgpI",
            "youtubeTitle","Protéger sa vie privée en ligne",
            "sourceUrl",   "https://www.cnil.fr/fr/vie-privee-les-bons-reflexes",
            "sourceLabel", "CNIL.fr",
            "tip",         "Vérifie régulièrement les paramètres de confidentialité de tes réseaux sociaux."
        ));
        TAG_RESOURCES.put("ViePrivee", Map.of(
            "label",       "Vie Privée",
            "emoji",       "🛡️",
            "youtubeId",   "fjOHQMlKgpI",
            "youtubeTitle","Protéger sa vie privée en ligne",
            "sourceUrl",   "https://www.cnil.fr/fr/vie-privee-les-bons-reflexes",
            "sourceLabel", "CNIL.fr",
            "tip",         "Ne partage pas d'informations personnelles (adresse, téléphone) avec des inconnus en ligne."
        ));
        TAG_RESOURCES.put("Cryptographie", Map.of(
            "label",       "Cryptographie",
            "emoji",       "🔐",
            "youtubeId",   "AQDCe585Lnc",
            "youtubeTitle","La cryptographie expliquée simplement",
            "sourceUrl",   "https://www.futura-sciences.com/tech/definitions/cryptologie-cryptographie-15745/",
            "sourceLabel", "Futura Sciences",
            "tip",         "Le chiffrement protège tes messages. Utilise des applications qui chiffrent de bout en bout."
        ));
        TAG_RESOURCES.put("Chiffrement", Map.of(
            "label",       "Chiffrement",
            "emoji",       "🔐",
            "youtubeId",   "AQDCe585Lnc",
            "youtubeTitle","Le chiffrement des données expliqué",
            "sourceUrl",   "https://www.futura-sciences.com/tech/definitions/cryptologie-cryptographie-15745/",
            "sourceLabel", "Futura Sciences",
            "tip",         "Chiffre tes fichiers sensibles et utilise le HTTPS pour toutes tes connexions web."
        ));
        TAG_RESOURCES.put("Navigation", Map.of(
            "label",       "Navigation Sécurisée",
            "emoji",       "🌍",
            "youtubeId",   "DQEHmFCLNkI",
            "youtubeTitle","Naviguer sur Internet en toute sécurité",
            "sourceUrl",   "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/naviguer-sur-internet",
            "sourceLabel", "Cybermalveillance.gouv.fr",
            "tip",         "Vérifie toujours que l'URL commence par https:// avant de saisir des informations."
        ));
        TAG_RESOURCES.put("WebSecurity", Map.of(
            "label",       "Sécurité Web",
            "emoji",       "🌐",
            "youtubeId",   "WlmKwIe9z1Q",
            "youtubeTitle","Les bases de la sécurité web",
            "sourceUrl",   "https://owasp.org/www-project-top-ten/",
            "sourceLabel", "OWASP Top 10",
            "tip",         "Méfie-toi des sites qui demandent trop d'informations personnelles sans raison valable."
        ));
        TAG_RESOURCES.put("SocialEngineering", Map.of(
            "label",       "Ingénierie Sociale",
            "emoji",       "🎭",
            "youtubeId",   "lc7scxvKQOo",
            "youtubeTitle","L'ingénierie sociale : comment se protéger",
            "sourceUrl",   "https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/ingenierie-sociale",
            "sourceLabel", "Cybermalveillance.gouv.fr",
            "tip",         "Méfie-toi des personnes qui créent l'urgence ou la peur pour t'obtenir des informations."
        ));
        TAG_RESOURCES.put("Respect", Map.of(
            "label",       "Respect en Ligne",
            "emoji",       "🤝",
            "youtubeId",   "dQw4w9WgXcQ",
            "youtubeTitle","Le respect sur Internet",
            "sourceUrl",   "https://www.internetsanscrainte.fr/",
            "sourceLabel", "Internet Sans Crainte",
            "tip",         "Traite les autres en ligne comme tu voudrais être traité. Signale tout contenu blessant."
        ));
        TAG_RESOURCES.put("CTF", Map.of(
            "label",       "CTF & Défis Cyber",
            "emoji",       "🏆",
            "youtubeId",   "8ev9ZX9J45A",
            "youtubeTitle","Qu'est-ce qu'un CTF en cybersécurité ?",
            "sourceUrl",   "https://www.root-me.org/",
            "sourceLabel", "Root-Me.org",
            "tip",         "Entraîne-toi sur des plateformes CTF comme Root-Me pour améliorer tes compétences pratiques."
        ));
        TAG_RESOURCES.put("Pentest", Map.of(
            "label",       "Pentest",
            "emoji",       "🔍",
            "youtubeId",   "3Kq1MIfTWCE",
            "youtubeTitle","Introduction au Pentest éthique",
            "sourceUrl",   "https://www.hack-academy.fr/",
            "sourceLabel", "Hack Academy",
            "tip",         "Le pentest éthique permet de trouver les failles avant les hackers malveillants."
        ));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<Map<String, Object>> getRecommendations(@PathVariable Long userId) {

        List<UserAnswer> answers = userAnswerRepository.findByUserId(userId);
        List<Score> scores = scoreRepository.findByUserId(userId);

        // ── Score moyen global ─────────────────────────────────────────
        double avgScore = scores.stream()
            .mapToDouble(s -> s.getScore() != null ? s.getScore() : 0)
            .average().orElse(0);

        // ── Stats par competenceType ───────────────────────────────────
        Map<String, long[]> tagStats = new LinkedHashMap<>();
        for (UserAnswer a : answers) {
            String tag = a.getCompetenceType();
            if (tag == null || tag.isBlank() || tag.equals("general") || tag.equals("cybersecurite-enfant")) continue;
            tagStats.computeIfAbsent(tag, k -> new long[]{0, 0});
            tagStats.get(tag)[1]++;
            if (Boolean.TRUE.equals(a.getIsCorrect())) {
                tagStats.get(tag)[0]++;
            }
        }

        // ── Calcul % par tag + enrichissement avec ressources ──────────
        List<Map<String, Object>> tagResults = new ArrayList<>();
        List<Map<String, Object>> weakResources = new ArrayList<>();

        for (Map.Entry<String, long[]> entry : tagStats.entrySet()) {
            String tag = entry.getKey();
            long correct = entry.getValue()[0];
            long total   = entry.getValue()[1];
            double pct   = total > 0 ? Math.round((double) correct / total * 100.0) : 0;
            String status = pct >= 70 ? "MAITRISE" : pct >= 40 ? "EN_PROGRES" : "FAIBLE";

            Map<String, Object> tagInfo = new LinkedHashMap<>();
            tagInfo.put("tag",        tag);
            tagInfo.put("correct",    correct);
            tagInfo.put("total",      total);
            tagInfo.put("percentage", pct);
            tagInfo.put("status",     status);

            // Ajouter les ressources si disponibles
            Map<String, String> res = TAG_RESOURCES.get(tag);
            if (res != null) {
                tagInfo.put("label",        res.get("label"));
                tagInfo.put("emoji",        res.get("emoji"));
                tagInfo.put("youtubeId",    res.get("youtubeId"));
                tagInfo.put("youtubeTitle", res.get("youtubeTitle"));
                tagInfo.put("sourceUrl",    res.get("sourceUrl"));
                tagInfo.put("sourceLabel",  res.get("sourceLabel"));
                tagInfo.put("tip",          res.get("tip"));
            }
            tagResults.add(tagInfo);

            // Collecter les ressources pour les tags faibles (<60%)
            if (pct < 60 && res != null) {
                Map<String, Object> weak = new LinkedHashMap<>(tagInfo);
                weakResources.add(weak);
            }
        }

        // Trier par % croissant
        tagResults.sort(Comparator.comparingDouble(m -> (Double) m.get("percentage")));
        weakResources.sort(Comparator.comparingDouble(m -> (Double) m.get("percentage")));

        // ── Message global ─────────────────────────────────────────────
        String globalMessage;
        String globalEmoji;
        if (avgScore >= 80) {
            globalMessage = "Excellent travail ! Tu maîtrises très bien la cybersécurité. Continue à te perfectionner !";
            globalEmoji = "🌟";
        } else if (avgScore >= 60) {
            globalMessage = "Bon travail ! Tu progresses bien. Revois les thèmes en difficulté pour devenir un expert !";
            globalEmoji = "💪";
        } else if (avgScore >= 40) {
            globalMessage = "Tu es sur la bonne voie ! Consulte les ressources ci-dessous pour renforcer tes connaissances.";
            globalEmoji = "📚";
        } else {
            globalMessage = "Pas de panique ! Tout le monde commence quelque part. Ces ressources vont t'aider à progresser rapidement !";
            globalEmoji = "🚀";
        }

        // ── Réponse finale ─────────────────────────────────────────────
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("userId",        userId);
        result.put("avgScore",      Math.round(avgScore * 10.0) / 10.0);
        result.put("totalQuizzes",  scores.size());
        result.put("totalAnswers",  answers.size());
        result.put("globalMessage", globalMessage);
        result.put("globalEmoji",   globalEmoji);
        result.put("tagStats",      tagResults);
        result.put("weakResources", weakResources);

        return ResponseEntity.ok(result);
    }
}