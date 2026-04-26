package com.example.demo.service;

import java.util.List;

import org.springframework.lang.NonNull;
import org.springframework.stereotype.Service;

import com.example.demo.entity.User;
import com.example.demo.payload.UpdateProfileRequest;
import com.example.demo.repository.ScoreRepository;
import com.example.demo.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final ScoreRepository scoreRepository;

    public UserService(UserRepository userRepository, ScoreRepository scoreRepository) {
        this.userRepository = userRepository;
        this.scoreRepository = scoreRepository;
    }

    public User createUser(@NonNull User user){
        return userRepository.save(user);
    }

    public User getUser(Long id){
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<User> getAllUsers(){
        return userRepository.findAll();
    }

    public User updateUser(User user){
        return userRepository.save(user);
    }

    public void deleteUser(Long id){
        userRepository.deleteById(id);
    }

    public List<User> findByProfilAndNiveau(String profil, String niveau){
        return userRepository.findByProfilAndNiveau(profil, niveau);
    }

    public User updateNiveauByEmail(String email, com.example.demo.enums.Niveau niveau) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setNiveau(niveau);
        return userRepository.save(user);
    }

    public User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    /** Update nom, email, profession uniquement (prenom et age ne sont plus exposés) */
    public User updateProfile(Long id, UpdateProfileRequest request) {
        User user = getUser(id);
        if (request.getNom() != null) user.setNom(request.getNom());
        if (request.getEmail() != null) user.setEmail(request.getEmail());
        if (request.getProfession() != null) user.setProfession(request.getProfession());
        return userRepository.save(user);
    }

    public int getQuizCompletedCount(Long userId) {
        return scoreRepository.findByUserId(userId).size();
    }

    public Double getAverageScore(Long userId) {
        List<com.example.demo.entity.Score> scores = scoreRepository.findByUserId(userId);
        if (scores.isEmpty()) return null;
        double sum = scores.stream().mapToDouble(s -> s.getScore() != null ? s.getScore() : 0).sum();
        return sum / scores.size();
    }
}
