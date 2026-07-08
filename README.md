# PFE-CyberSafe

## Description du projet

**PFE-CyberSafe** est une plateforme web interactive dédiée à la sensibilisation et à la formation en cybersécurité.

L'objectif de cette plateforme est d'aider les utilisateurs (enfants et professionnels) à développer leurs connaissances en cybersécurité à travers des cours, des quiz interactifs, des recommandations intelligentes et des contenus pédagogiques adaptés à leur niveau.

La plateforme propose un environnement d'apprentissage sécurisé avec une gestion des utilisateurs basée sur les rôles.

---

## Fonctionnalités principales

### Gestion des utilisateurs
- Authentification sécurisée avec **Keycloak**.
- Gestion des rôles et des autorisations (RBAC) :
  - Administrateur
  - Professionnel
  - Enfant
- Gestion des profils utilisateurs.

### Formation en cybersécurité
- Cours organisés par niveaux :
  - Débutant
  - Intermédiaire
  - Expert
- Modules sur différents thèmes :
  - Sécurité des mots de passe
  - Phishing
  - Réseaux
  - Cryptographie
  - Protection des données
  - Sécurité Web
  - Ingénierie sociale

### Évaluation des connaissances
- Quiz interactifs.
- Suivi des scores et de la progression.
- Blocage des quiz selon les règles de validation.
- Génération d'attestations de réussite.

### Assistance intelligente
- Chatbot de sensibilisation à la cybersécurité.
- Système de recommandations de ressources.
- Suggestions personnalisées selon le profil de l'utilisateur.

### Sécurité
- Authentification et autorisation avec **Keycloak**.
- Gestion des sessions avec **JWT**.
- Contrôle d'accès basé sur les rôles (RBAC).
- Protection contre les robots avec **Google reCAPTCHA**.
- Sécurisation des échanges entre le frontend et le backend.

---

# Technologies utilisées

## Frontend

- React.js
- Vite
- JavaScript
- Bootstrap
- Axios

## Backend

- Java
- Spring Boot
- Spring Security
- Spring Data JPA
- REST API

## Base de données

- MySQL

## Gestion de l'authentification

- Keycloak
- JWT (JSON Web Token)

## Intelligence artificielle

- Chatbot intelligent
- Système de recommandation
- Assistance à l'apprentissage

## Outils

- GitHub
- Visual Studio Code
- Maven

---

# Architecture du projet
PFE-CyberSafe/
│
├── backend/
│ └── Application Spring Boot
│
├── frontend/
│ └── Application React.js
│
└── README.md
