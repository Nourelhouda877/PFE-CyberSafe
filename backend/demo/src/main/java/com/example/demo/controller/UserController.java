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
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.NiveauRequest;
import com.example.demo.payload.UpdateProfileRequest;
import com.example.demo.payload.UserProfileResponse;
import com.example.demo.service.UserService;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }

    /**
     * Retrieve profile information for the given user id.
     * Access is restricted: a user may only read their own data (403 otherwise).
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
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse(false, "Accès non autorisé"));
        }
        User user = userService.getUser(id);
        int quizCompleted = userService.getQuizCompletedCount(id);
        Double score = userService.getAverageScore(id);
        UserProfileResponse profile = UserProfileResponse.from(user, quizCompleted, score);
        return ResponseEntity.ok(profile);
    }

    /**
     * Returns the profile of the currently logged-in user.
     * The frontend can call this without knowing the user's ID upfront.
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
        return ResponseEntity.ok(profile);
    }

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    /**
     * Update own profile (nom, prenom, email, age, profession).
     * A user can only update their own profile (403 otherwise).
     * Returns a UserProfileResponse so the frontend receives all fields consistently.
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody UpdateProfileRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        User currentUser = userService.getUserByEmail(auth.getName());
        if (!currentUser.getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new ApiResponse(false, "Accès non autorisé"));
        }
        // ✅ FIX : on retourne UserProfileResponse (cohérent avec GET /me et GET /{id})
        // au lieu de l'entité JPA brute User qui peut ne pas sérialiser correctement
        // les champs prenom / nom / age après update.
        User updated = userService.updateProfile(id, request);
        int quizCompleted = userService.getQuizCompletedCount(id);
        Double score = userService.getAverageScore(id);
        UserProfileResponse profile = UserProfileResponse.from(updated, quizCompleted, score);
        return ResponseEntity.ok(profile);
    }

    @PutMapping
    public User updateUser(@RequestBody User user) {
        return userService.updateUser(user);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
    }

    @GetMapping("/profil/{profil}/niveau/{niveau}")
    public List<User> getByProfilAndNiveau(@PathVariable String profil, @PathVariable String niveau) {
        return userService.findByProfilAndNiveau(profil, niveau);
    }

    @PostMapping("/level")
    public ResponseEntity<?> updateLevel(@RequestBody NiveauRequest request) {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();
            User updatedUser = userService.updateNiveauByEmail(email, request.getNiveau());
            return ResponseEntity.ok(new ApiResponse(true,
                    "Niveau enregistré avec succès. Nouveau niveau: " + updatedUser.getNiveau()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }
}

