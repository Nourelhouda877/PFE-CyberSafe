package com.example.demo.service;

import com.example.demo.dto.*;
import com.example.demo.entity.*;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.repository.*;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SessionService {

    private final SessionRepository sessionRepository;
    private final CoursRepository coursRepository;
    private final TextCoursRepository textCoursRepository;
    private final VideoCoursRepository videoCoursRepository;
    private final GameCoursRepository gameCoursRepository;

    public SessionService(SessionRepository sessionRepository,
                          CoursRepository coursRepository,
                          TextCoursRepository textCoursRepository,
                          VideoCoursRepository videoCoursRepository,
                          GameCoursRepository gameCoursRepository) {
        this.sessionRepository = sessionRepository;
        this.coursRepository = coursRepository;
        this.textCoursRepository = textCoursRepository;
        this.videoCoursRepository = videoCoursRepository;
        this.gameCoursRepository = gameCoursRepository;
    }

    // ── CRUD de base ─────────────────────────────────────────────

    public Session createSession(Session session) {
        return sessionRepository.save(session);
    }

    public Session getSession(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found"));
    }

    public List<Session> getAllSessions() {
        return sessionRepository.findAll();
    }

    public Session updateSession(Session session) {
        return sessionRepository.save(session);
    }

    public void deleteSession(Long id) {
        sessionRepository.deleteById(id);
    }

    public List<Session> getSessionsByProfilAndNiveau(Profil profil, Niveau niveau) {
        return sessionRepository.findByProfilAndNiveauOrderByOrdre(profil, niveau);
    }

    // ── Retourne les sessions complètes en DTO ───────────────────

    public List<SessionDTO> getSessionsDTOByProfilAndNiveau(Profil profil, Niveau niveau) {
        List<Session> sessions = sessionRepository.findByProfilAndNiveauOrderByOrdre(profil, niveau);
        return sessions.stream().map(this::toSessionDTO).toList();
    }

    public SessionDTO getSessionDTO(Long id) {
        Session session = sessionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        return toSessionDTO(session);
    }

    // ── Mapping Session → SessionDTO ─────────────────────────────

    private SessionDTO toSessionDTO(Session session) {
        SessionDTO dto = new SessionDTO();
        dto.setId(session.getId());
        dto.setTitle(session.getTitle());
        dto.setDescription(session.getDescription());
        dto.setNiveau(session.getNiveau());
        dto.setProfil(session.getProfil());
        dto.setOrdre(session.getOrdre());
        
        // New fields for dynamic content
        dto.setBadge(session.getBadge());
        dto.setEmoji(session.getEmoji());
        dto.setAccentColor(session.getAccentColor());
        dto.setTag(session.getTag());
        dto.setXp(session.getXp());

        List<Cours> coursList = coursRepository.findBySessionId(session.getId());
        dto.setCours(coursList.stream().map(this::toCoursDTO).toList());

        return dto;
    }

    // ── Mapping Cours → CoursDTO ──────────────────────────────────

    /**
     * Convertit une URL YouTube watch/youtu.be en URL embed pour iframe.
     */
    private String toEmbedUrl(String url) {
        if (url == null || url.isBlank()) return url;
        if (url.contains("youtube.com/embed/")) return url;
        if (url.contains("youtube.com/watch")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("[?&]v=([^&]+)").matcher(url);
            if (m.find()) return "https://www.youtube.com/embed/" + m.group(1);
        }
        if (url.contains("youtu.be/")) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile("youtu\\.be/([^?&]+)").matcher(url);
            if (m.find()) return "https://www.youtube.com/embed/" + m.group(1);
        }
        return url;
    }

    private CoursDTO toCoursDTO(Cours cours) {
        CoursDTO dto = new CoursDTO();
        dto.setId(cours.getId());
        dto.setTitle(cours.getTitle());
        dto.setType(cours.getType());
        dto.setXp(cours.getXp());
        dto.setOrdre(cours.getOrdre());
        dto.setObligatoire(cours.getObligatoire());
        dto.setDuration(cours.getDuration());
        dto.setDescription(cours.getDescription());
        dto.setVideoUrl(toEmbedUrl(cours.getVideoUrl()));

        // Contenu selon le type
        if ("text".equals(cours.getType())) {
            textCoursRepository.findByCoursId(cours.getId())
                    .ifPresent(tc -> dto.setContent(tc.getContent()));

        } else if ("video".equals(cours.getType())) {
            videoCoursRepository.findByCoursId(cours.getId())
                    .ifPresent(vc -> {
                        dto.setVideoUrl(toEmbedUrl(vc.getVideoUrl()));
                        dto.setVideoTitre(vc.getVideoTitre());
                        dto.setVideoDesc(vc.getVideoDesc());
                    });

        } else if ("game".equals(cours.getType())) {
            gameCoursRepository.findByCoursId(cours.getId())
                    .ifPresent(gc -> dto.setGameUrl(gc.getGameUrl()));
        }

        // Quiz du cours
        if (cours.getQuiz() != null) {
            dto.setQuiz(toQuizDTO(cours.getQuiz()));
        }

        return dto;
    }

    // ── Mapping Quiz → QuizDTO ────────────────────────────────────

    private QuestionDTO toQuestionDTO(Question q) {
        QuestionDTO dto = new QuestionDTO();
        dto.setId(q.getId());
        dto.setQuestionText(q.getQuestionText());
        dto.setCompetenceTag(q.getCompetenceTag());
        dto.setOrdre(q.getOrdre());

        if (q.getOptions() != null) {
            List<OptionDTO> optionDTOs = q.getOptions().stream().map(o -> {
                OptionDTO oDTO = new OptionDTO();
                oDTO.setId(o.getId());
                oDTO.setOptionText(o.getOptionText());
                oDTO.setIsCorrect(o.getIsCorrect());
                oDTO.setOrdre(o.getOrdre());
                return oDTO;
            }).toList();
            dto.setOptions(optionDTOs);
        }

        return dto;
    }
// — Mapping Quiz → QuizDTO ————————————————————
private QuizDTO toQuizDTO(Quiz quiz) {
    QuizDTO dto = new QuizDTO();
    dto.setId(quiz.getId());
    dto.setType(quiz.getType());
    dto.setOrdre(quiz.getOrdre());

    if (quiz.getQuestions() != null) {
        dto.setQuestions(quiz.getQuestions().stream()
            .map(this::toQuestionDTO)  // maintenant toQuestionDTO est utilisée ici
            .toList());
    }

    return dto;
}
}