package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.payload.ApiResponse;
import com.example.demo.payload.NiveauRequest;
import com.example.demo.payload.UpdateProfileRequest;
import com.example.demo.payload.UserProfileResponse;
import com.example.demo.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
            // Get current authenticated user
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            String email = authentication.getName();

            // Update user niveau
            User updatedUser = userService.updateNiveauByEmail(email, request.getNiveau());

            return ResponseEntity.ok(new ApiResponse(true, 
                "Niveau enregistré avec succès. Nouveau niveau: " + updatedUser.getNiveau()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new ApiResponse(false, e.getMessage()));
        }
    }
}

