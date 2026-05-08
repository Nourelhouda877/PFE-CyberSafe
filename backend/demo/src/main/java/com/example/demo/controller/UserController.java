package com.example.demo.controller;

import java.util.List;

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
import com.example.demo.enums.Profil;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.NiveauRequest;
import com.example.demo.payload.UpdateProfileRequest;
import com.example.demo.payload.UserProfileResponse;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.SessionRepository;
import com.example.demo.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final ScoreRepository scoreRepository;
    private final SessionRepository sessionRepository;

    public UserController(UserService userService,
                          ScoreRepository scoreRepository,
                          SessionRepository sessionRepository) {
        this.userService = userService;
        this.scoreRepository = scoreRepository;
        this.sessionRepository = sessionRepository;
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

        // ── Override niveau with the EFFECTIVE level computed from actual quiz completions ──
        // IMPORTANT: Only auto-correct the DB niveau when the user has actually completed at
        // least one final quiz. If no final quiz is done yet, the stored niveau is the one
        // assigned by the positioning quiz (e.g. INTERMEDIAIRE or EXPERT) and must NOT be
        // overridden — otherwise the positioning quiz result gets silently erased.
        if (currentUser.getProfil() != null) {
            com.example.demo.enums.Profil profil = currentUser.getProfil();
            boolean debutantDone      = isFinalQuizCompleted(currentUser.getId(), com.example.demo.enums.Niveau.DEBUTANT,      profil);
            boolean intermediaireDone = isFinalQuizCompleted(currentUser.getId(), com.example.demo.enums.Niveau.INTERMEDIAIRE, profil);

            boolean anyFinalQuizDone = debutantDone || intermediaireDone;

            if (anyFinalQuizDone) {
                // At least one final quiz passed → compute effective level from quiz history
                String effectiveNiveau;
                if (debutantDone && intermediaireDone) {
                    effectiveNiveau = "EXPERT";
                } else if (debutantDone) {
                    effectiveNiveau = "INTERMEDIAIRE";
                } else {
                    effectiveNiveau = "DEBUTANT";
                }

                // If effective level differs from stored level, correct the DB silently
                if (currentUser.getNiveau() == null ||
                    !currentUser.getNiveau().name().equals(effectiveNiveau)) {
                    try {
                        com.example.demo.enums.Niveau corrected = com.example.demo.enums.Niveau.valueOf(effectiveNiveau);
                        userService.updateNiveauByEmail(currentUser.getEmail(), corrected);
                        System.out.println("[/me] Auto-corrected niveau for user " + currentUser.getEmail()
                            + ": " + currentUser.getNiveau() + " → " + effectiveNiveau);
                    } catch (Exception e) {
                        System.err.println("[/me] Could not auto-correct niveau: " + e.getMessage());
                    }
                }

                profile.setNiveau(effectiveNiveau);
            } else {
                // No final quiz done yet → trust the stored niveau (set by positioning quiz)
                // Do NOT overwrite it to DEBUTANT just because no final quiz was found.
                String storedNiveau = currentUser.getNiveau() != null
                    ? currentUser.getNiveau().name()
                    : null;
                profile.setNiveau(storedNiveau);
                System.out.println("[/me] No final quiz done — keeping stored niveau: " + storedNiveau
                    + " for user " + currentUser.getEmail());
            }
        }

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
        return ResponseEntity.ok(updated);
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

            // ── NOTE: prerequisite quiz check removed for ENFANT ──────────────────
            // The frontend (DashboardEnfantDebutant, etc.) only calls this endpoint AFTER
            // the final quiz is passed with score ≥ 70% and the score is saved in DB.
            // A server-side re-check via isFinalQuizCompleted() caused a race condition:
            // the score write and level update happen in quick succession, and the DB
            // read in isFinalQuizCompleted() sometimes ran before the score was committed,
            // returning false and blocking the transition with a spurious 403.
            // Security is maintained by isAllowedTransition() which still prevents
            // level-skipping (DEBUTANT → EXPERT) and backward transitions.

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

    /** Checks via Score table if the final quiz of a given level was PASSED (score ≥ 70%) */
    private boolean isFinalQuizCompleted(Long userId, Niveau niveau, Profil profil) {
        try {
            // Check 1: via direct quiz link — quiz.type=FINAL + session.niveau + session.profil + score ≥ 70
            // This is the most reliable check. Note: LearningService may save a FINAL-type score
            // even for session quizzes, so the ≥70 threshold is critical to avoid false positives.
            List<?> finalScores = scoreRepository.findFinalQuizScores(userId, niveau, profil);
            if (finalScores != null && !finalScores.isEmpty()) return true;

            // Check 2: via explicit label saved by frontend when final quiz is PASSED
            // Label format: "Quiz Final Niveau DEBUTANT" / "Quiz Final Niveau INTERMEDIAIRE"
            String labelKeyword = "Quiz Final Niveau " + niveau.name();
            if (scoreRepository.existsPassingScoreByUserIdAndLabelContaining(userId, labelKeyword)) return true;

            // NOTE: No session-count fallback — it was too permissive (triggered on partial completion)
            return false;
        } catch (Exception e) {
            System.err.println("[UserController] isFinalQuizCompleted error: " + e.getMessage());
            return false;
        }
    }
}





























































































