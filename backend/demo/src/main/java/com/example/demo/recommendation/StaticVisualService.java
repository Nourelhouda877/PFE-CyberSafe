package com.example.demo.recommendation;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  StaticVisualService
 *  Responsabilité UNIQUE : fournir des visuels statiques (images PNG + mind maps)
 *  selon les competenceTag des questions incorrectes de l'utilisateur.
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Chaque compétence est associée à :
 *    - une IMAGE d'explication (infographie PNG stockée dans /public/visuals/images/)
 *    - une MIND MAP (carte mentale PNG stockée dans /public/visuals/mindmaps/)
 *
 *  Structure de chaque visuel retourné (compatible frontend) :
 *  {
 *    "type":        "image" | "mindmap",
 *    "tag":         "phishing",
 *    "title":       "Reconnaître un email de phishing",
 *    "description": "Infographie des 6 signes d'un phishing",
 *    "src":         "/visuals/images/Phishing.png",        ← chemin statique frontend
 *    "alt":         "Infographie phishing",
 *    "emoji":       "🎣",
 *    "profil":      "BOTH" | "ENFANT" | "PROFESSIONNEL"
 *  }
 *
 *  Fichiers PNG disponibles dans /public/visuals/images/ :
 *    AppSec.png, Auth.png, Chiffrement.png, CIA.png, CloudSec.png,
 *    Confidentialité.png, Crypto.png, Cryptographie.png, CTF.png, Data.png,
 *    Email.png, Endpoint.png, Fondamentaux.png, Forensics.png, IA.png,
 *    IAM.png, IoT.png, Menaces.png, MotDePasse.png, Navigation.png,
 *    Network.png, OffSec.png, Pentest.png, Phishing.png, Reseau.png,
 *    Respect.png, RGPD.png, RGPDpro.png, Réglementation.png, SOC.png,
 *    Social Eng..png, SocialEngineering.png, ViePrivee.png, Virus.png,
 *    VulnMgmt.png, Web.png, WebSecurity.png, WiFi.png
 * ═══════════════════════════════════════════════════════════════════════════
 */
@Service
public class StaticVisualService {

    private static final Logger log = LoggerFactory.getLogger(StaticVisualService.class);

    /** Préfixe des chemins statiques exposés par le frontend React/Vite (public/) */
    @Value("${app.visuals.base-path:/visuals}")
    private String visualsBasePath;

    /** Nombre maximum de visuels retournés dans une recommandation */
    private static final int MAX_VISUALS = 6;

    /**
     * Liste des fichiers mindmap qui existent réellement dans /public/visuals/mindmaps/.
     * IMPORTANT : mettre à jour cette liste à chaque ajout de fichier mindmap.
     * Pour l'instant seul AppSec_mindmap.png est disponible.
     */
    private static final java.util.Set<String> AVAILABLE_MINDMAPS = java.util.Set.of(
        // Ajouter ici les noms exacts des fichiers une fois qu'ils existent physiquement
        // dans /public/visuals/mindmaps/ :
        // "AppSec_mindmap.png",
        // "Auth_mindmap.png",
        // "CIA_mindmap.png",
        // "Chiffrement_mindmap.png",
        // "CloudSec_mindmap.png",
        // "Email_mindmap.png",
        // "Endpoint_mindmap.png",
        // "Fondamentaux_mindmap.png",
        // "Forensics_mindmap.png",
        // "IA_mindmap.png",
        // "IAM_mindmap.png",
        // "IoT_mindmap.png",
        // "Menaces_mindmap.png",
        // "MotDePasse_mindmap.png",
        // "Navigation_mindmap.png",
        // "Network_mindmap.png",
        // "OffSec_mindmap.png",
        // "Pentest_mindmap.png",
        // "Phishing_mindmap.png",
        // "RGPD_mindmap.png",
        // "RGPDpro_mindmap.png",
        // "Reseau_mindmap.png",
        // "Respect_mindmap.png",
        // "SOC_mindmap.png",
        // "SocialEngineering_mindmap.png",
        // "ViePrivee_mindmap.png",
        // "Virus_mindmap.png",
        // "VulnMgmt_mindmap.png",
        // "WebSecurity_mindmap.png",
        // "WiFi_mindmap.png"
    );

    // ────────────────────────────────────────────────────────────────────────
    //  CATALOGUE DES VISUELS PAR COMPETENCE_TAG
    //  fileName = nom exact du fichier PNG dans /public/visuals/images/
    //  fileNameMindmap = nom exact dans /public/visuals/mindmaps/ (à adapter si besoin)
    // ────────────────────────────────────────────────────────────────────────

    private static final List<VisualDefinition> VISUAL_CATALOG = List.of(

        // ── PHISHING ──────────────────────────────────────────────────────────
        new VisualDefinition(
            "phishing",
            "Phishing.png",
            "Phishing_mindmap.png",
            "Les 6 signes d'un email de phishing",
            "Carte mentale : Phishing & Hameçonnage",
            "Infographie des indicateurs clés pour détecter un email frauduleux",
            "Toutes les techniques de phishing et leurs contre-mesures",
            "🎣", "BOTH"
        ),

        // ── EMAIL ─────────────────────────────────────────────────────────────
        new VisualDefinition(
            "email",
            "Email.png",
            "Email_mindmap.png",
            "Sécurité des emails",
            "Carte mentale : Email & Messagerie sécurisée",
            "Bonnes pratiques pour sécuriser ses communications par email",
            "Protocoles email, chiffrement et détection de menaces",
            "📧", "BOTH"
        ),

        // ── MOT DE PASSE / AUTHENTIFICATION ──────────────────────────────────
        new VisualDefinition(
            "password",
            "MotDePasse.png",
            "MotDePasse_mindmap.png",
            "Créer un mot de passe fort",
            "Carte mentale : Mots de passe & Authentification",
            "Règles pour créer et gérer des mots de passe sécurisés",
            "Politiques de mots de passe, gestionnaires et 2FA",
            "🔑", "BOTH"
        ),
        new VisualDefinition(
            "authentification",
            "Auth.png",
            "Auth_mindmap.png",
            "L'authentification à deux facteurs (2FA)",
            "Carte mentale : Authentification & Identité",
            "Comment fonctionne la double authentification",
            "Méthodes d'authentification : MFA, biométrie, clés physiques",
            "🔐", "BOTH"
        ),

        // ── IAM ───────────────────────────────────────────────────────────────
        new VisualDefinition(
            "iam",
            "IAM.png",
            "IAM_mindmap.png",
            "Gestion des identités et des accès (IAM)",
            "Carte mentale : IAM & Contrôle d'accès",
            "Principes du contrôle d'accès et de la gestion des identités",
            "RBAC, ABAC, Zero Trust et gouvernance des accès",
            "🪪", "PROFESSIONNEL"
        ),

        // ── MALWARE / VIRUS / RANSOMWARE ─────────────────────────────────────
        new VisualDefinition(
            "malware",
            "Menaces.png",
            "Menaces_mindmap.png",
            "Types de logiciels malveillants",
            "Carte mentale : Malwares & Protection",
            "Infographie des différents types de malware et leurs effets",
            "Virus, trojans, ransomware, spyware : comprendre et se protéger",
            "🦠", "BOTH"
        ),
        new VisualDefinition(
            "virus",
            "Virus.png",
            "Virus_mindmap.png",
            "Comment se propage un virus informatique",
            "Carte mentale : Virus & Antivirus",
            "Cycle de vie d'un virus et mécanismes de propagation",
            "Fonctionnement des virus, vers et chevaux de Troie",
            "🦠", "BOTH"
        ),
        new VisualDefinition(
            "ransomware",
            "Menaces.png",
            "Menaces_mindmap.png",
            "Anatomie d'une attaque ransomware",
            "Carte mentale : Ransomware & Sauvegarde",
            "Les étapes d'une attaque par rançongiciel et comment s'en protéger",
            "Vecteurs d'infection, chiffrement, rançon et récupération",
            "💀", "PROFESSIONNEL"
        ),

        // ── RÉSEAU / FIREWALL / VPN / WIFI ───────────────────────────────────
        new VisualDefinition(
            "réseau",
            "Reseau.png",
            "Reseau_mindmap.png",
            "Les couches du modèle OSI simplifiées",
            "Carte mentale : Sécurité Réseau",
            "Comprendre les protocoles réseau et leurs vulnérabilités",
            "TCP/IP, DNS, DHCP, pare-feu et sécurité réseau",
            "🌐", "BOTH"
        ),
        new VisualDefinition(
            "firewall",
            "Network.png",
            "Network_mindmap.png",
            "Comment fonctionne un pare-feu",
            "Carte mentale : Pare-feu & Filtrage",
            "Règles de filtrage et types de pare-feu (stateful, NGFW, WAF)",
            "Architecture réseau sécurisée avec DMZ et pare-feu",
            "🛡️", "BOTH"
        ),
        new VisualDefinition(
            "vpn",
            "Network.png",
            "Network_mindmap.png",
            "VPN : tunnel chiffré expliqué",
            "Carte mentale : VPN & Confidentialité",
            "Comment un VPN protège vos communications",
            "Protocoles VPN, cas d'usage et limites",
            "🌐", "BOTH"
        ),
        new VisualDefinition(
            "wifi",
            "WiFi.png",
            "WiFi_mindmap.png",
            "Sécurité des réseaux Wi-Fi",
            "Carte mentale : Wi-Fi & Sécurité sans fil",
            "Les risques des réseaux Wi-Fi publics et comment s'en protéger",
            "WPA2, WPA3, réseaux publics et attaques sans fil",
            "📶", "BOTH"
        ),

        // ── CHIFFREMENT / CRYPTOGRAPHIE ───────────────────────────────────────
        new VisualDefinition(
            "cryptographie",
            "Cryptographie.png",
            "Cryptographie_mindmap.png",
            "Chiffrement symétrique vs asymétrique",
            "Carte mentale : Cryptographie",
            "Comprendre AES, RSA et les algorithmes de hachage",
            "PKI, certificats, HTTPS et algorithmes cryptographiques",
            "🔒", "BOTH"
        ),
        new VisualDefinition(
            "chiffrement",
            "Chiffrement.png",
            "Chiffrement_mindmap.png",
            "Le chiffrement des données en pratique",
            "Carte mentale : Chiffrement & Protection des données",
            "Chiffrement au repos, en transit et bout en bout",
            "TLS, GPG, chiffrement disque et données personnelles",
            "🔒", "BOTH"
        ),

        // ── INGÉNIERIE SOCIALE ────────────────────────────────────────────────
        new VisualDefinition(
            "social_engineering",
            "SocialEngineering.png",
            "SocialEngineering_mindmap.png",
            "Techniques d'ingénierie sociale",
            "Carte mentale : Manipulation & Social Engineering",
            "Phishing, vishing, smishing, pretexting et baiting",
            "Psychologie de la manipulation et contre-mesures",
            "🎭", "BOTH"
        ),

        // ── VULNÉRABILITÉS WEB (OWASP) ────────────────────────────────────────
        new VisualDefinition(
            "web_security",
            "WebSecurity.png",
            "WebSecurity_mindmap.png",
            "OWASP Top 10 — Les risques web",
            "Carte mentale : Sécurité Web & OWASP",
            "Les 10 vulnérabilités web les plus critiques",
            "Injection, XSS, CSRF, SSRF et contrôle d'accès défaillant",
            "🌍", "BOTH"
        ),
        new VisualDefinition(
            "injection",
            "Web.png",
            "Web_mindmap.png",
            "Comprendre les injections SQL",
            "Carte mentale : Injections & Sécurité des données",
            "Comment fonctionnent les attaques par injection et comment les prévenir",
            "SQL injection, NoSQL injection, XSS et validation des entrées",
            "💉", "PROFESSIONNEL"
        ),

        // ── RGPD / DONNÉES PERSONNELLES ───────────────────────────────────────
        new VisualDefinition(
            "rgpd",
            "RGPD.png",
            "RGPD_mindmap.png",
            "Le RGPD en une infographie",
            "Carte mentale : RGPD & Protection des données",
            "Vos droits et les obligations des entreprises selon le RGPD",
            "Principes RGPD, DPO, consentement et sanctions",
            "📜", "BOTH"
        ),
        new VisualDefinition(
            "rgpd_pro",
            "RGPDpro.png",
            "RGPDpro_mindmap.png",
            "Le RGPD pour les professionnels",
            "Carte mentale : RGPD Entreprise & Conformité",
            "Obligations légales, DPO et mise en conformité RGPD",
            "Registre des traitements, analyse d'impact et sanctions RGPD",
            "📜", "PROFESSIONNEL"
        ),
        new VisualDefinition(
            "confidentialité",
            "Confidentialité.png",
            "Confidentialité_mindmap.png",
            "Protéger sa vie privée en ligne",
            "Carte mentale : Confidentialité & Vie privée",
            "Techniques pour préserver sa confidentialité sur internet",
            "Trackers, métadonnées, OSINT et protection de la vie privée",
            "🕵️", "BOTH"
        ),
        new VisualDefinition(
            "vie_privee",
            "ViePrivee.png",
            "ViePrivee_mindmap.png",
            "Vie privée numérique",
            "Carte mentale : Vie privée & Données personnelles",
            "Comment protéger vos données personnelles en ligne",
            "Réseaux sociaux, localisation, empreinte numérique",
            "🔏", "BOTH"
        ),

        // ── SAUVEGARDE ────────────────────────────────────────────────────────
        new VisualDefinition(
            "sauvegarde",
            "Data.png",
            "Data_mindmap.png",
            "La règle de sauvegarde 3-2-1",
            "Carte mentale : Sauvegarde & PRA",
            "Stratégie de sauvegarde pour ne jamais perdre ses données",
            "Plan de reprise d'activité, RTO, RPO et sauvegardes hors site",
            "💾", "BOTH"
        ),

        // ── DATA / PROTECTION DES DONNÉES ────────────────────────────────────
        // Tag BDD exact : "data" — utilisé quand les questions portent sur la
        // sécurité et la gestion des données (distinct de "sauvegarde")
        new VisualDefinition(
            "data",
            "Data.png",
            "Data_mindmap.png",
            "Protection et gestion des données",
            "Carte mentale : Données & Sécurité",
            "Bonnes pratiques pour sécuriser et gérer vos données sensibles",
            "Chiffrement, sauvegarde, classification et cycle de vie des données",
            "🗄️", "BOTH"
        ),

        // ── VULNÉRABILITÉ / GESTION DES PATCHES ──────────────────────────────
        new VisualDefinition(
            "vulnérabilité",
            "VulnMgmt.png",
            "VulnMgmt_mindmap.png",
            "Cycle de vie d'une vulnérabilité",
            "Carte mentale : Gestion des vulnérabilités",
            "De la découverte au patch : comment les failles sont gérées",
            "CVE, CVSS, zero-day, bug bounty et patch management",
            "⚠️", "PROFESSIONNEL"
        ),

        // ── SÉCURITÉ CLOUD ────────────────────────────────────────────────────
        new VisualDefinition(
            "cloud",
            "CloudSec.png",
            "CloudSec_mindmap.png",
            "Sécurité dans le cloud",
            "Carte mentale : Cloud Security",
            "Les enjeux de sécurité dans les environnements cloud",
            "IaaS, PaaS, SaaS, responsabilité partagée et conformité cloud",
            "☁️", "PROFESSIONNEL"
        ),

        // ── ENDPOINT / SÉCURITÉ DES POSTES ───────────────────────────────────
        new VisualDefinition(
            "endpoint",
            "Endpoint.png",
            "Endpoint_mindmap.png",
            "Sécurité des terminaux (Endpoint Security)",
            "Carte mentale : Endpoint & Protection des postes",
            "Protéger les ordinateurs, mobiles et objets connectés",
            "EDR, antivirus, MDM et sécurité des appareils",
            "💻", "BOTH"
        ),

        // ── IoT ───────────────────────────────────────────────────────────────
        new VisualDefinition(
            "iot",
            "IoT.png",
            "IoT_mindmap.png",
            "Sécurité de l'Internet des objets (IoT)",
            "Carte mentale : IoT & Objets connectés",
            "Les risques liés aux objets connectés et comment les sécuriser",
            "Firmware, protocoles IoT, segmentation réseau",
            "📡", "BOTH"
        ),

        // ── FONDAMENTAUX ─────────────────────────────────────────────────────
        new VisualDefinition(
            "fondamentaux",
            "Fondamentaux.png",
            "Fondamentaux_mindmap.png",
            "Les fondamentaux de la cybersécurité",
            "Carte mentale : Fondamentaux Cybersécurité",
            "Les concepts de base essentiels en cybersécurité",
            "CIA, défense en profondeur, principe du moindre privilège",
            "🏗️", "BOTH"
        ),
        new VisualDefinition(
            "cia",
            "CIA.png",
            "CIA_mindmap.png",
            "La triade CIA : Confidentialité, Intégrité, Disponibilité",
            "Carte mentale : Triade CIA",
            "Les trois piliers fondamentaux de la sécurité de l'information",
            "Confidentialité, intégrité, disponibilité et leurs applications",
            "🔺", "BOTH"
        ),

        // ── NAVIGATION SÉCURISÉE ──────────────────────────────────────────────
        new VisualDefinition(
            "navigation",
            "Navigation.png",
            "Navigation_mindmap.png",
            "Naviguer en sécurité sur internet",
            "Carte mentale : Navigation & Hygiène numérique",
            "Bonnes pratiques pour une navigation web sécurisée",
            "HTTPS, cookies, trackers, navigateurs et extensions sécurité",
            "🧭", "BOTH"
        ),

        // ── FORENSICS / SOC ───────────────────────────────────────────────────
        new VisualDefinition(
            "forensics",
            "Forensics.png",
            "Forensics_mindmap.png",
            "Investigation numérique (Forensics)",
            "Carte mentale : Forensics & Investigation",
            "Méthodes d'analyse forensique après un incident",
            "Collecte de preuves, analyse de logs et chaîne de custody",
            "🔍", "PROFESSIONNEL"
        ),
        new VisualDefinition(
            "soc",
            "SOC.png",
            "SOC_mindmap.png",
            "Le Security Operations Center (SOC)",
            "Carte mentale : SOC & Surveillance",
            "Rôle et fonctionnement d'un SOC",
            "SIEM, alertes, incidents et réponse aux menaces",
            "🖥️", "PROFESSIONNEL"
        ),

        // ── RÉGLEMENTATION ────────────────────────────────────────────────────
        new VisualDefinition(
            "réglementation",
            "Réglementation.png",
            "Réglementation_mindmap.png",
            "La réglementation en cybersécurité",
            "Carte mentale : Réglementation & Conformité",
            "Les principales lois et normes en cybersécurité",
            "ISO 27001, NIS2, RGPD, PCI-DSS et cadres réglementaires",
            "⚖️", "PROFESSIONNEL"
        ),

        // ── PENTEST / OFFSEC ─────────────────────────────────────────────────
        new VisualDefinition(
            "pentest",
            "Pentest.png",
            "Pentest_mindmap.png",
            "Les étapes d'un test d'intrusion",
            "Carte mentale : Pentest & Hacking éthique",
            "Méthodologie d'un pentest de la reconnaissance à l'exploitation",
            "Recon, scanning, exploitation, post-exploitation et rapport",
            "🎯", "BOTH"
        ),
        // ── CTF ──────────────────────────────────────────────────────────────
        new VisualDefinition(
            "ctf",
            "CTF.png",
            "CTF.png",
            "Capture The Flag — Les bases",
            "Capture The Flag — Les bases",
            "Comprendre les défis CTF : cryptographie, web, forensics, pwn",
            "Comprendre les défis CTF : cryptographie, web, forensics, pwn",
            "🚩", "BOTH"
        ),

        new VisualDefinition(
            "offsec",
            "OffSec.png",
            "OffSec_mindmap.png",
            "Sécurité offensive",
            "Carte mentale : Offensive Security",
            "Techniques offensives pour comprendre les attaquants",
            "Red team, exploitation, privilege escalation et lateral movement",
            "⚔️", "PROFESSIONNEL"
        ),

        // ── APPLICATION SECURITY ─────────────────────────────────────────────
        new VisualDefinition(
            "appsec",
            "AppSec.png",
            "AppSec_mindmap.png",
            "Sécurité applicative (AppSec)",
            "Carte mentale : Application Security",
            "Intégrer la sécurité tout au long du cycle de développement",
            "SAST, DAST, SDLC sécurisé et DevSecOps",
            "🛠️", "PROFESSIONNEL"
        ),

        // ── INTELLIGENCE ARTIFICIELLE & CYBERSÉCURITÉ ─────────────────────────
        new VisualDefinition(
            "ia",
            "IA.png",
            "IA_mindmap.png",
            "IA et cybersécurité",
            "Carte mentale : IA & Cybersécurité",
            "Comment l'IA est utilisée pour attaquer et défendre",
            "Deepfakes, attaques adversariales, IA défensive et détection d'anomalies",
            "🤖", "BOTH"
        ),

        // ── RESPECT / ÉTHIQUE NUMÉRIQUE ───────────────────────────────────────
        new VisualDefinition(
            "respect",
            "Respect.png",
            "Respect_mindmap.png",
            "Respect et éthique numérique",
            "Carte mentale : Éthique & Comportement en ligne",
            "Les règles de bonne conduite sur internet",
            "Cyberharcèlement, droit à l'image et citoyenneté numérique",
            "🤝", "ENFANT"
        )
    );

    // ────────────────────────────────────────────────────────────────────────
    //  POINT D'ENTRÉE PRINCIPAL
    // ────────────────────────────────────────────────────────────────────────

    /**
     * Retourne une liste de visuels (images + mind maps) correspondant aux
     * competenceTag des questions incorrectes de l'utilisateur.
     *
     * @param competenceTags tags des questions ratées (ex: ["phishing", "malware"])
     * @param isChild        true = profil enfant → visuels simplifiés si disponibles
     * @return liste de visuels formatés pour le frontend (max MAX_VISUALS)
     */
    public List<Map<String, Object>> getVisualsForTags(
            List<String> competenceTags,
            boolean isChild) {

        if (competenceTags == null || competenceTags.isEmpty()) {
            log.debug("[Visuals] Aucun tag → fallback générique");
            return buildFallbackVisuals(isChild);
        }

        List<Map<String, Object>> result = new ArrayList<>();
        // Ensemble des tags catalogue déjà utilisés → empêche les doublons
        // (ex: "cia" apparaissant deux fois, ou deux tags différents résolvant vers le même catalogue)
        java.util.Set<String> usedCatalogTags = new java.util.LinkedHashSet<>();

        // Dédupliquer les tags entrants (même tag brut répété plusieurs fois)
        List<String> dedupedTags = competenceTags.stream()
            .filter(t -> t != null && !t.isBlank())
            .map(t -> t.toLowerCase().trim())
            .distinct()
            .collect(java.util.stream.Collectors.toList());

        for (String tag : dedupedTags) {
            if (result.size() >= MAX_VISUALS) break;

            String normalizedTag = tag;
            VisualDefinition def = findDefinition(normalizedTag);

            if (def == null) {
                log.debug("[Visuals] Aucune définition pour le tag '{}' → ignoré", tag);
                continue;
            }

            // Filtre selon le profil (visuels PROFESSIONNEL exclus pour les enfants)
            if (isChild && "PROFESSIONNEL".equals(def.profil)) {
                log.debug("[Visuals] Visuel '{}' exclu pour profil ENFANT", tag);
                continue;
            }

            // Empêche un doublon si deux tags différents résolvent vers le même catalogue
            // (ex: "cia" répété, ou "triade" + "cia" → même VisualDefinition "cia")
            if (!usedCatalogTags.add(def.tag)) {
                log.debug("[Visuals] Tag catalogue '{}' déjà utilisé → doublon ignoré", def.tag);
                continue;
            }

            // Ajoute toujours l'infographie (elle existe pour tous les tags)
            if (result.size() < MAX_VISUALS) {
                result.add(buildVisual(
                    "image",
                    def.tag,
                    def.fileName,
                    def.titleImage,
                    def.descriptionImage,
                    def.emoji,
                    def.profil
                ));
            }

            // Ajoute la mind map si elle existe, sinon rien (l'infographie suffit)
            if (result.size() < MAX_VISUALS && !isChild
                    && AVAILABLE_MINDMAPS.contains(def.fileNameMindmap)) {
                result.add(buildVisual(
                    "mindmap",
                    def.tag,
                    def.fileNameMindmap,
                    def.titleMindmap,
                    def.descriptionMindmap,
                    def.emoji,
                    def.profil
                ));
            }
        }

        // Si aucun visuel trouvé → fallback
        if (result.isEmpty()) {
            log.info("[Visuals] Aucun visuel trouvé pour les tags {} → fallback", competenceTags);
            return buildFallbackVisuals(isChild);
        }

        log.info("[Visuals] {} visuel(s) sélectionné(s) pour les tags {}", result.size(), competenceTags);
        return result;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  CONSTRUCTION D'UN VISUEL
    // ────────────────────────────────────────────────────────────────────────

    private Map<String, Object> buildVisual(
            String type,
            String tag,
            String fileName,
            String title,
            String description,
            String emoji,
            String profil) {

        String folder = "mindmap".equals(type) ? "mindmaps" : "images";
        String src    = visualsBasePath + "/" + folder + "/" + fileName;

        Map<String, Object> v = new LinkedHashMap<>();
        v.put("type",        type);       // "image" | "mindmap"
        v.put("tag",         tag);
        v.put("title",       title);
        v.put("description", description);
        v.put("src",         src);        // ex: /visuals/images/Phishing.png
        v.put("alt",         title);
        v.put("emoji",       emoji);
        v.put("profil",      profil);
        return v;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  RECHERCHE DANS LE CATALOGUE
    // ────────────────────────────────────────────────────────────────────────

    /**
     * Trouve la définition de visuel correspondant à un tag.
     * Recherche d'abord une correspondance exacte, puis partielle.
     */
    private VisualDefinition findDefinition(String tag) {
        // 1. Correspondance exacte
        for (VisualDefinition def : VISUAL_CATALOG) {
            if (def.tag.equals(tag)) return def;
        }

        // 2. Alias sémantiques EN PRIORITÉ (avant la correspondance partielle)
        //    Évite que "ir" matche "virus" ou "firewall" par correspondance partielle
        String aliased = resolveAlias(tag);
        if (aliased != null) {
            for (VisualDefinition def : VISUAL_CATALOG) {
                if (def.tag.equals(aliased)) return def;
            }
        }

        // 3. Correspondance partielle (en dernier recours)
        //    Contrainte : le tag catalogue doit avoir au moins 4 caractères pour éviter
        //    les faux positifs (ex: "ia" matchant "réglementation", "cia" matchant "social_engineering")
        for (VisualDefinition def : VISUAL_CATALOG) {
            if (def.tag.length() >= 4 && (tag.contains(def.tag) || def.tag.contains(tag))) return def;
        }

        return null;
    }

    /**
     * Alias sémantiques : variantes d'un même domaine → tag canonique du catalogue.
     * Couvre toutes les formes possibles de la BDD : PascalCase, abréviations,
     * formes avec point, underscores, accents, formes courtes, etc.
     */
    private String resolveAlias(String tag) {
        if (tag == null) return null;
        return switch (tag.toLowerCase().trim()) {

            // ── MOT DE PASSE ─────────────────────────────────────────────────
            case "mot de passe", "motdepasse", "password", "mdp",
                 "mot_de_passe", "motde passe", "mots de passe"
                    -> "password";

            // ── AUTHENTIFICATION ─────────────────────────────────────────────
            case "2fa", "mfa", "double authentification", "auth",
                 "authentification", "authentication", "authent."
                    -> "authentification";

            // ── MALWARE / VIRUS ──────────────────────────────────────────────
            case "virus", "trojan", "cheval de troie", "spyware", "adware",
                 "malware", "logiciel malveillant", "logiciels malveillants"
                    -> "malware";
            case "rançongiciel", "rançon", "ransom", "ransomware"
                    -> "ransomware";

            // ── RÉSEAU ───────────────────────────────────────────────────────
            case "network", "protocole", "tcp", "udp", "dns",
                 "reseau", "réseau", "reseaux", "réseaux", "sécurité réseau",
                 "securite reseau", "securite réseau"
                    -> "réseau";
            case "pare-feu", "waf", "ids", "ips", "firewall"
                    -> "firewall";

            // ── CRYPTOGRAPHIE / CHIFFREMENT ──────────────────────────────────
            case "encrypt", "encryption", "aes", "rsa", "hash", "sha",
                 "crypto", "cryptographie", "cryptography"
                    -> "cryptographie";
            case "chiffrement", "chiffrement données", "chiffrement donnees",
                 "encryption des données"
                    -> "chiffrement";

            // ── SOCIAL ENGINEERING ───────────────────────────────────────────
            // Toutes les formes abrégées/variantes possibles de la BDD
            case "social engineering", "socialengineering", "social_engineering",
                 "social eng.", "social eng", "social-eng", "socialeng",
                 "social engin.", "social engin", "soc.eng.", "soc. eng.",
                 "ingénierie sociale", "ingenierie sociale", "ingénieriesociale",
                 "manipulation", "manipulation sociale", "ing. sociale",
                 "vishing", "smishing", "pretexting", "baiting"
                    -> "social_engineering";

            // ── SÉCURITÉ WEB ─────────────────────────────────────────────────
            case "xss", "csrf", "ssrf", "sql", "web",
                 "websecurity", "web security", "websec", "websécurité",
                 "securite web", "sécurité web", "web_security"
                    -> "web_security";
            case "sqli", "sql injection", "injection sql"
                    -> "injection";

            // ── RGPD / DONNÉES PERSO ─────────────────────────────────────────
            case "gdpr", "données personnelles", "donnees personnelles", "cnil",
                 "rgpd", "règlement général", "reglement general"
                    -> "rgpd";
            case "rgpd_pro", "rgpdpro", "rgpd pro", "rgpd professionnel"
                    -> "rgpd_pro";
            case "confidentialite", "confidentialité", "confidentiality"
                    -> "confidentialité";
            case "vie privée", "vie_privee", "vieprivee", "vie privee",
                 "vieprive", "vie_privée", "vieprivée", "vie_prive",
                 "privacy", "vie-privée"
                    -> "vie_privee";

            // ── DATA / SAUVEGARDE ─────────────────────────────────────────────
            case "backup", "plan de reprise", "pra", "pca", "sauvegarde"
                    -> "sauvegarde";
            // "data" = tag BDD exact pour les questions sur la sécurité des données
            case "data", "données", "donnees", "data security", "datasecurity",
                 "protection des données", "gestion des données",
                 "protection donnees", "securite donnees", "sécurité données",
                 "donnée", "données sensibles"
                    -> "data";

            // ── VULNÉRABILITÉ ─────────────────────────────────────────────────
            case "vulnerabilite", "vulnerabilité", "vuln", "vulnerability",
                 "cve", "zero-day", "0day", "patch", "faille",
                 "vulnmgmt", "vulnerability management",
                 "gestion des vulnérabilités", "gestion vulnerabilites"
                    -> "vulnérabilité";

            // ── CLOUD ─────────────────────────────────────────────────────────
            case "cloud", "aws", "azure", "gcp", "cloudsec",
                 "cloud security", "sécurité cloud", "securite cloud"
                    -> "cloud";

            // ── IOT ───────────────────────────────────────────────────────────
            case "iot", "objets connectés", "objets connectes", "smart home",
                 "internet of things", "internet des objets"
                    -> "iot";

            // ── PENTEST / OFFSEC ──────────────────────────────────────────────
            case "pentest", "test d'intrusion", "hacking éthique",
                 "hacking ethique", "ethical hacking", "test intrusion"
                    -> "pentest";
            case "offsec", "offensive security", "red team", "redteam",
                 "offensive sec.", "off. sec."
                    -> "offsec";

            // ── SOC / FORENSICS ───────────────────────────────────────────────
            case "soc", "siem", "surveillance", "security operations"
                    -> "soc";
            case "forensic", "forensics", "investigation", "incident",
                 "digital forensics", "investigation numérique",
                 "analyse forensique"
                    -> "forensics";
            case "ir", "incident response", "incident-response", "response",
                 "réponse incident", "reponse incident", "gestion incident"
                    -> "forensics";

            // ── RÉGLEMENTATION ────────────────────────────────────────────────
            case "réglementation", "reglementation", "conformité", "conformite",
                 "iso27001", "iso 27001", "nis2", "pci", "nist", "compliance",
                 "réglementaire", "reglementaire", "normes", "législation"
                    -> "réglementation";

            // ── WIFI ──────────────────────────────────────────────────────────
            case "wifi", "wi-fi", "sans fil", "wireless", "wi fi",
                 "réseau sans fil", "reseau sans fil"
                    -> "wifi";

            // ── NAVIGATION ────────────────────────────────────────────────────
            case "navigation", "navigateur", "browser", "https",
                 "navigation sécurisée", "navigation securisee",
                 "hygiène numérique", "hygiene numerique"
                    -> "navigation";

            // ── IA ────────────────────────────────────────────────────────────
            case "ia", "intelligence artificielle", "machine learning",
                 "deepfake", "ai", "artificial intelligence", "deep learning"
                    -> "ia";

            // ── APPSEC ────────────────────────────────────────────────────────
            case "appsec", "devsecops", "sast", "dast",
                 "application security", "securite applicative",
                 "sécurité applicative", "sdlc"
                    -> "appsec";

            // ── ENDPOINT ──────────────────────────────────────────────────────
            case "endpoint", "edr", "antivirus", "mdm",
                 "endpoint security", "securite poste", "sécurité poste",
                 "terminal", "poste de travail", "endpoint sec.",
                 "sécurité terminal", "protection poste"
                    -> "endpoint";

            // ── FONDAMENTAUX ──────────────────────────────────────────────────
            case "fondamentaux", "bases", "introduction", "fondamental",
                 "base", "basics", "cybersec", "cyber",
                 "cybersécurité générale", "cybersecurite generale",
                 "généralités", "generalites"
                    -> "fondamentaux";

            // ── CIA (triade) ───────────────────────────────────────────────────
            case "cia", "triade", "triade cia",
                 "confidentialité intégrité disponibilité",
                 "confidentialite integrite disponibilite",
                 "disponibilité", "intégrité", "disponibilite", "integrite",
                 "piliers sécurité", "principes sécurité"
                    -> "cia";

            // ── IAM ───────────────────────────────────────────────────────────
            case "iam", "identity", "access management", "controle acces",
                 "contrôle d'accès", "gestion identites",
                 "gestion des identités", "rbac", "zero trust"
                    -> "iam";

            // ── PHISHING / EMAIL ──────────────────────────────────────────────
            case "phishing", "hameçonnage", "hameconnage",
                 "spear phishing", "spearphishing"
                    -> "phishing";
            case "email", "mail", "messagerie", "courriel",
                 "e-mail", "emails", "mails"
                    -> "email";

            default -> null;
        };
    }

    // ────────────────────────────────────────────────────────────────────────
    //  FALLBACK GÉNÉRIQUE
    // ────────────────────────────────────────────────────────────────────────

    /**
     * Visuels génériques cybersécurité quand aucun tag spécifique n'est reconnu.
     */
    private List<Map<String, Object>> buildFallbackVisuals(boolean isChild) {
        List<Map<String, Object>> fallback = new ArrayList<>();

        if (isChild) {
            fallback.add(buildVisual(
                "image", "fondamentaux",
                "Fondamentaux.png",
                "La cybersécurité pour les jeunes",
                "Les règles d'or pour naviguer en sécurité sur internet",
                "🔐", "ENFANT"
            ));
        } else {
            fallback.add(buildVisual(
                "image", "fondamentaux",
                "Fondamentaux.png",
                "Panorama de la cybersécurité",
                "Vue d'ensemble des domaines et bonnes pratiques en cybersécurité",
                "🔐", "BOTH"
            ));
            // Mindmap fallback uniquement si le fichier existe
            if (AVAILABLE_MINDMAPS.contains("Fondamentaux_mindmap.png")) {
                fallback.add(buildVisual(
                    "mindmap", "fondamentaux",
                    "Fondamentaux_mindmap.png",
                    "Carte mentale : Cybersécurité globale",
                    "Architecture complète des domaines de la cybersécurité",
                    "🗺️", "BOTH"
                ));
            }
        }

        return fallback;
    }

    // ────────────────────────────────────────────────────────────────────────
    //  INNER CLASS : définition d'un visuel
    // ────────────────────────────────────────────────────────────────────────

    private static class VisualDefinition {
        final String tag;
        final String fileName;          // nom exact du fichier image PNG
        final String fileNameMindmap;   // nom exact du fichier mindmap PNG
        final String titleImage;
        final String titleMindmap;
        final String descriptionImage;
        final String descriptionMindmap;
        final String emoji;
        final String profil;            // "BOTH" | "ENFANT" | "PROFESSIONNEL"

        VisualDefinition(String tag,
                         String fileName,
                         String fileNameMindmap,
                         String titleImage,
                         String titleMindmap,
                         String descriptionImage,
                         String descriptionMindmap,
                         String emoji,
                         String profil) {
            this.tag                = tag;
            this.fileName           = fileName;
            this.fileNameMindmap    = fileNameMindmap;
            this.titleImage         = titleImage;
            this.titleMindmap       = titleMindmap;
            this.descriptionImage   = descriptionImage;
            this.descriptionMindmap = descriptionMindmap;
            this.emoji              = emoji;
            this.profil             = profil;
        }
    }
}















































































