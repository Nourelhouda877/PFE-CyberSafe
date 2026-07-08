package com.example.demo.service;

import com.example.demo.dto.CoursDTO;
import com.example.demo.dto.QuizDTO;
import com.example.demo.entity.Cours;
import com.example.demo.entity.Quiz;
import com.example.demo.repository.CoursRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CoursService {

    private final CoursRepository coursRepository;
    private final QuizService quizService;

    public CoursService(CoursRepository coursRepository, QuizService quizService){
        this.coursRepository = coursRepository;
        this.quizService = quizService;
    }

    /**
     * Convertit automatiquement une URL YouTube watch en URL embed.
     * Ex: https://www.youtube.com/watch?v=ABC123  ->  https://www.youtube.com/embed/ABC123
     */
    private String toEmbedUrl(String url) {
        if (url == null || url.isBlank()) return url;
        if (url.contains("youtube.com/embed/")) return url;
        if (url.contains("youtube.com/watch")) {
            String videoId = url.replaceAll(".*[?&]v=([^&]+).*", "$1");
            return "https://www.youtube.com/embed/" + videoId;
        }
        if (url.contains("youtu.be/")) {
            String videoId = url.replaceAll(".*youtu\\.be/([^?&]+).*", "$1");
            return "https://www.youtube.com/embed/" + videoId;
        }
        return url;
    }

    public Cours createCours(Cours cours){
        cours.setVideoUrl(toEmbedUrl(cours.getVideoUrl()));
        return coursRepository.save(cours);
    }

    public Cours getCours(Long id){
        return coursRepository.findById(id).orElseThrow(() -> new RuntimeException("Cours not found"));
    }

    public List<Cours> getAllCours(){
        return coursRepository.findAll();
    }

    public Cours updateCours(Cours cours){
        cours.setVideoUrl(toEmbedUrl(cours.getVideoUrl()));
        return coursRepository.save(cours);
    }

    public void deleteCours(Long id){
        coursRepository.deleteById(id);
    }

    public List<Cours> getCoursBySessionId(Long sessionId){
        return coursRepository.findBySessionId(sessionId);
    }

    // ─── DTO Methods (for Frontend) ──────────────────────────

    /**
     * Convert Cours entity to CoursDTO
     */
    private CoursDTO convertToDTO(Cours cours) {
        CoursDTO dto = new CoursDTO();
        dto.setId(cours.getId());
        dto.setTitle(cours.getTitle());
        dto.setType(cours.getType());
        dto.setXp(cours.getXp());
        dto.setOrdre(cours.getOrdre());
        dto.setObligatoire(cours.getObligatoire());
        dto.setDuration(cours.getDuration());
        dto.setDescription(cours.getDescription());
        dto.setContent(cours.getContent());
        dto.setVideoUrl(cours.getVideoUrl());

        // Include quiz if present
        if (cours.getQuiz() != null) {
            dto.setQuiz(quizService.convertToDTO(cours.getQuiz()));
        }

        return dto;
    }

    /**
     * Get all courses as DTOs
     */
    public List<CoursDTO> getAllCoursDTOs() {
        return coursRepository.findAll().stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }

    /**
     * Get single course as DTO
     */
    public CoursDTO getCoursDTOById(Long id) {
        Cours cours = getCours(id);
        return convertToDTO(cours);
    }

    /**
     * Get courses by session ID as DTOs
     */
    public List<CoursDTO> getCoursDTOBySessionId(Long sessionId) {
        return coursRepository.findBySessionId(sessionId).stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
    }
}


