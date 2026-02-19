package com.example.demo.controller;

import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.service.SessionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
public class SessionController {

    private final SessionService sessionService;

    public SessionController(SessionService sessionService){
        this.sessionService = sessionService;
    }

    @PostMapping
    public Session createSession(@RequestBody Session session){
        return sessionService.createSession(session);
    }

    @GetMapping("/{id}")
    public Session getSession(@PathVariable Long id){
        return sessionService.getSession(id);
    }

    @GetMapping
    public List<Session> getAllSessions(){
        return sessionService.getAllSessions();
    }

    @PutMapping
    public Session updateSession(@RequestBody Session session){
        return sessionService.updateSession(session);
    }

    @DeleteMapping("/{id}")
    public void deleteSession(@PathVariable Long id){
        sessionService.deleteSession(id);
    }

    @GetMapping("/profil/{profil}/niveau/{niveau}")
    public List<Session> getSessionsByProfilAndNiveau(@PathVariable Profil profil, @PathVariable Niveau niveau){
        return sessionService.getSessionsByProfilAndNiveau(profil, niveau);
    }
}

