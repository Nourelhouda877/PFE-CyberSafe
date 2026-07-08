package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.User;
import com.example.demo.enums.Niveau;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.NiveauRequest;
import com.example.demo.payload.UpdateProfileRequest;
import com.example.demo.payload.UserProfileResponse;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.service.NotificationService;
import com.example.demo.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;
    private final NotificationService notificationService;

    public UserController(UserService userService,
                          ScoreRepository scoreRepository,
                          SessionRepository sessionRepository,
                          NotificationService notificationService) {
        this.userService = userService;
        this.scoreRepository = scoreRepository;
        this.sessionRepository = sessionRepository;
        this.notificationService = notificationService;
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    /**
     * Get user profile by id. JWT required. User can only access their own profile (403 otherwise).
     */
    /**
     * Retrieve profile information for the given user id.  Access is restricted so that a
     * user may only read their own data; any attempt to fetch another user's profile will
     * result in 403 FORBIDDEN.  This endpoint is used by the frontend when a path like
     * /profile/{userId} is needed.
     */
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User currentUser = userService.getUserByEmail(auth.getName());
        if (!currentUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ApiResponse(false, "Accès non autorisé"));
        }
        User user = userService.getUser(id);
        int quizCompleted = userService.getQuizCompletedCount(id);
        Double score = userService.getAverageScore(id);
        UserProfileResponse profile = UserProfileResponse.from(user, quizCompleted, score);
        return ResponseEntity.ok(profile);
    }

    /**
     * Helper that returns the profile of whoever is currently logged in.  The frontend
     * page `/profile` can call this without needing to know the user's ID upfront.
     */
    @org.springframework.security.access.prepost.PreAuthorize("isAuthenticated()")
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User currentUser = userService.getUserByEmail(auth.getName());
        int quizCompleted = userService.getQuizCompletedCount(currentUser.getId());
        Double score = userService.getAverageScore(currentUser.getId());
        UserProfileResponse profile = UserProfileResponse.from(currentUser, quizCompleted, score);

        // Le niveau est TOUJOURS lu depuis la BDD tel quel.
        // Il ne doit jamais être modifié automatiquement au login.
        // La seule façon de changer le niveau est via :
        //   - POST /api/sessions/pro/level-complete/{niveau}  (quiz final PRO réussi ≥70%)
        //   - POST /api/users/level                           (quiz de positionnement)
        //   - POST /api/niveau/evaluate                       (mini-quiz positionnement enfant)
        return ResponseEntity.ok(profile);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    /**
     * Update own profile (nom, prenom, email). User can only update their own profile (403 otherwise).
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User currentUser = userService.getUserByEmail(auth.getName());
        if (!currentUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new ApiResponse(false, "Accès non autorisé"));
        }
        User updated = userService.updateProfile(id, request);
        int quizCompleted = userService.getQuizCompletedCount(updated.getId());
        Double score = userService.getAverageScore(updated.getId());
        return ResponseEntity.ok(UserProfileResponse.from(updated, quizCompleted, score));
    }

    @PutMapping
    public User updateUser(@RequestBody User user) {
        return userService.updateUser(user);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id){
        userService.deleteUser(id);
    }

    @GetMapping("/profil/{profil}/niveau/{niveau}")
    public List<User> getByProfilAndNiveau(@PathVariable String profil, @PathVariable String niveau){
        return userService.findByProfilAndNiveau(profil, niveau);
    }

    /**
     * POST /api/users/xp
     * Ajoute des XP au total cumulé de l'utilisateur connecté.
     * Body: { "xp": 250, "niveau": "DEBUTANT" }   (niveau = label pour le log, optionnel)
     */
    @PostMapping("/xp")
    public ResponseEntity<?> addXp(@RequestBody Map<String, Object> body) {
        try {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || !auth.isAuthenticated())
                return ResponseEntity.status(401).build();

            User user = userService.getUserByEmail(auth.getName());

            int xpToAdd = 0;
            try { xpToAdd = ((Number) body.get("xp")).intValue(); } catch (Exception ignored) {}

            if (xpToAdd <= 0)
                return ResponseEntity.badRequest().body(new ApiResponse(false, "La valeur xp doit être > 0"));

            user.addXp(xpToAdd);
            userService.updateUser(user);

            String niveau = body.containsKey("niveau") ? body.get("niveau").toString() : "?";
            System.out.println("[XP] +" + xpToAdd + " XP pour " + user.getEmail()
                + " (niveau " + niveau + ") → total=" + user.getNbXp());

            return ResponseEntity.ok(Map.of(
                "nbXp",   user.getNbXp(),
                "added",  xpToAdd,
                "niveau", niveau
            ));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(new ApiResponse(false, e.getMessage()));
        }
    }

    @PostMapping("/level")
    public ResponseEntity<?> updateLevel(@RequestBody NiveauRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();

            User user = userService.getUserByEmail(email);
            Niveau currentNiveau = user.getNiveau();
            Niveau requestedNiveau = request.getNiveau();

            // ── Valider que requestedNiveau est bien présent dans le body ────────────
            if (requestedNiveau == null) {
                return ResponseEntity.badRequest().body(
                    new ApiResponse(false,
                        "Le champ 'niveau' est obligatoire et doit être DEBUTANT, INTERMEDIAIRE ou EXPERT"));
            }

            // ── Quiz de positionnement : autorise toujours l'assignation initiale ──
            // Si le flag positioning=true est envoyé, on bypass la validation de transition.
            // Cela couvre le cas PROFESSIONNEL qui repasse le quiz de positionnement.
            boolean isPositioningQuiz = Boolean.TRUE.equals(request.getPositioning());

            if (!isPositioningQuiz) {
                // ── Validate: only allow progression forward, never skip levels ──────
                boolean isValidTransition = isAllowedTransition(currentNiveau, requestedNiveau);
                if (!isValidTransition) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                        new ApiResponse(false,
                            "Transition de niveau refusée: " + currentNiveau + " → " + requestedNiveau +
                            ". Niveau actuel: " + currentNiveau));
                }
            }

            // ── Vérification des sessions complétées pour les ENFANTS ────────────────
            // Pour un ENFANT, la montée de niveau (ex: DEBUTANT → INTERMEDIAIRE) n'est
            // autorisée que si toutes les sessions du niveau actuel sont terminées.
            // Pour les PROFESSIONNELS, la vérification est faite dans /api/sessions/pro/level-complete.
            // Le flag positioning=true (quiz de positionnement initial) bypass cette vérification.
            if (!isPositioningQuiz
                    && currentNiveau != null
                    && !currentNiveau.equals(requestedNiveau)
                    && com.example.demo.enums.Profil.ENFANT.equals(user.getProfil())) {

                boolean allDone = areAllEnfantSessionsCompleted(user, currentNiveau);
                if (!allDone) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN).body(
                        new ApiResponse(false,
                            "Toutes les sessions du niveau " + currentNiveau.name()
                            + " doivent être complétées avant de passer au niveau suivant."));
                }
            }

            User updatedUser = userService.updateNiveauByEmail(email, requestedNiveau);

            return ResponseEntity.ok(new ApiResponse(true,
                "Niveau enregistré avec succès. Nouveau niveau: " + updatedUser.getNiveau()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }

    /** Returns true only for valid forward transitions or staying at same level */
    private boolean isAllowedTransition(Niveau current, Niveau requested) {
        if (current == null) {
            // New user: positioning quiz can assign any starting level (DEBUTANT, INTERMEDIAIRE, or EXPERT)
            return true;
        }
        // Allow staying at same level or going exactly one step forward
        if (current == requested) return true;
        if (current == Niveau.DEBUTANT && requested == Niveau.INTERMEDIAIRE) return true;
        if (current == Niveau.INTERMEDIAIRE && requested == Niveau.EXPERT) return true;
        // Block skipping levels (DEBUTANT → EXPERT) or going backward
        return false;
    }

    /** Returns the level whose quiz must be completed to unlock the requested level */
    private Niveau getPrerequisiteLevel(Niveau requested) {
        if (requested == Niveau.INTERMEDIAIRE) return Niveau.DEBUTANT;
        if (requested == Niveau.EXPERT) return Niveau.INTERMEDIAIRE;
        return null;
    }

    /**
     * Vérifie que toutes les sessions du niveau actuel sont complétées par l'enfant.
     *
     * Une session est considérée complétée si l'utilisateur y est inscrit
     * (table user_sessions, remplie par POST /api/sessions/{id}/enroll).
     *
     * Utilisé dans updateLevel() pour bloquer une montée de niveau anticipée.
     */
    /**
     * Vérifie que toutes les sessions du niveau actuel sont complétées par l'enfant.
     *
     * Trois sources combinées en OR pour maximiser la couverture :
     *   1. Table user_sessions (enrollment via POST /api/sessions/{id}/enroll)
     *   2. Scores liés à des quiz de session (findCompletedSessionIdsByUserId)
     *   3. Blob de progression JSON stocké via /api/progression/{niveau}
     *      (champ completedSessions = tableau d'indices — fallback pour les anciens utilisateurs)
     */
    private boolean areAllEnfantSessionsCompleted(com.example.demo.entity.User user, Niveau niveau) {
        try {
            java.util.List<com.example.demo.entity.Session> sessionsForLevel =
                sessionRepository.findByProfilAndNiveauOrderByOrdre(
                    com.example.demo.enums.Profil.ENFANT, niveau);

            if (sessionsForLevel == null || sessionsForLevel.isEmpty()) {
                return true; // Pas de sessions → on laisse passer
            }

            int totalSessions = sessionsForLevel.size();

            // ── Source 1 : enrollments (user_sessions) ────────────────────────
            java.util.Set<Long> enrolledIds = new java.util.HashSet<>();
            if (user.getSessions() != null) {
                user.getSessions().forEach(s -> enrolledIds.add(s.getId()));
            }

            // ── Source 2 : scores liés à des quiz de session ──────────────────
            try {
                java.util.List<Long> viaScores = scoreRepository.findCompletedSessionIdsByUserId(user.getId());
                if (viaScores != null) enrolledIds.addAll(viaScores);
            } catch (Exception ignored) {}
            try {
                java.util.List<Long> viaDirect = scoreRepository.findDirectSessionIdsByUserId(user.getId());
                if (viaDirect != null) enrolledIds.addAll(viaDirect);
            } catch (Exception ignored) {}

            long completedViaEnrollment = sessionsForLevel.stream()
                .filter(s -> enrolledIds.contains(s.getId()))
                .count();

            if (completedViaEnrollment >= totalSessions) {
                System.out.println("[UserController] areAllEnfantSessionsCompleted (enrollment): userId="
                    + user.getId() + " niveau=" + niveau
                    + " " + completedViaEnrollment + "/" + totalSessions + " ✅");
                return true;
            }

            // ── Source 3 : blob de progression JSON (fallback) ────────────────
            // Le blob stocke completedSessions = [0, 1, 2, ...] (indices de sessions complétées).
            // Si le nombre d'indices >= totalSessions, toutes les sessions sont terminées.
            try {
                String json = notificationService.getProgressionState(user.getId(), niveau.name());
                if (json != null && !json.equals("{}")) {
                    com.fasterxml.jackson.databind.ObjectMapper mapper =
                        new com.fasterxml.jackson.databind.ObjectMapper();
                    @SuppressWarnings("unchecked")
                    java.util.Map<String, Object> state = mapper.readValue(json, java.util.Map.class);
                    Object rawList = state.get("completedSessions");
                    if (rawList instanceof java.util.List) {
                        int blobCount = ((java.util.List<?>) rawList).size();
                        System.out.println("[UserController] areAllEnfantSessionsCompleted (blob): userId="
                            + user.getId() + " niveau=" + niveau
                            + " blobCount=" + blobCount + "/" + totalSessions);
                        if (blobCount >= totalSessions) {
                            System.out.println("[UserController] areAllEnfantSessionsCompleted (blob): ✅");
                            return true;
                        }
                    }
                }
            } catch (Exception blobEx) {
                System.err.println("[UserController] Blob progression read error: " + blobEx.getMessage());
            }

            System.out.println("[UserController] areAllEnfantSessionsCompleted: userId=" + user.getId()
                + " niveau=" + niveau + " ❌ enrollment=" + completedViaEnrollment + "/" + totalSessions);
            return false;

        } catch (Exception e) {
            System.err.println("[UserController] Session completion check error: " + e.getMessage());
            return true; // Fallback permissif pour ne pas bloquer l'utilisateur en cas d'erreur
        }
    }

    /** Checks via Score table if the final quiz of a given level was PASSED (score ≥ 70%) */
}















































































































































































































































































































































































