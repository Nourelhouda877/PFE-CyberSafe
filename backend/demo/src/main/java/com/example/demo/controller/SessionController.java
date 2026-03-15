package com.example.demo.controller;

import com.example.demo.dto.SessionDTO;
import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.service.SessionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    // ── CRUD de base ─────────────────────────────────────────────

    @PostMapping
    public Session createSession(@RequestBody Session session) {
        return sessionService.createSession(session);
    }

    @PutMapping
    public Session updateSession(@RequestBody Session session) {
        return sessionService.updateSession(session);
    }

    @DeleteMapping("/{id}")
    public void deleteSession(@PathVariable Long id) {
        sessionService.deleteSession(id);
    }

    // ── Endpoints frontend (DTOs) ─────────────────────────────────

    /**
     * GET /api/sessions?niveau=DEBUTANT&profil=ENFANT
     * Utilisé par le dashboard React
     */
    @GetMapping
    public ResponseEntity<List<SessionDTO>> getSessions(
            @RequestParam(required = false) Niveau niveau,
            @RequestParam(required = false) Profil profil) {

        if (niveau != null && profil != null) {
            return ResponseEntity.ok(
                sessionService.getSessionsDTOByProfilAndNiveau(profil, niveau)
            );
        }

        // Sans paramètres → toutes les sessions (usage admin)
        return ResponseEntity.ok(
            sessionService.getAllSessions().stream()
                .map(s -> {
                    SessionDTO dto = new SessionDTO();
                    dto.setId(s.getId());
                    dto.setTitle(s.getTitle());
                    dto.setDescription(s.getDescription());
                    dto.setNiveau(s.getNiveau());
                    dto.setProfil(s.getProfil());
                    dto.setOrdre(s.getOrdre());
                    return dto;
                }).toList()
        );
    }

    /**
     * GET /api/sessions/{id}
     * Retourne une session complète avec ses cours
     */
    @GetMapping("/{id}")
    public ResponseEntity<SessionDTO> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.getSessionDTO(id));
    }

    /**
     * GET /api/sessions/profil/{profil}/niveau/{niveau}
     * Ancien endpoint conservé pour compatibilité
     */
    @GetMapping("/profil/{profil}/niveau/{niveau}")
    public List<Session> getSessionsByProfilAndNiveau(
            @PathVariable Profil profil,
            @PathVariable Niveau niveau) {
        return sessionService.getSessionsByProfilAndNiveau(profil, niveau);
    }
}