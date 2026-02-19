package com.example.demo.service;

import com.example.demo.entity.Session;
import com.example.demo.enums.Niveau;
import com.example.demo.enums.Profil;
import com.example.demo.repository.SessionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SessionService {

    private final SessionRepository sessionRepository;

    public SessionService(SessionRepository sessionRepository){
        this.sessionRepository = sessionRepository;
    }

    public Session createSession(Session session){
        return sessionRepository.save(session);
    }

    public Session getSession(Long id){
        return sessionRepository.findById(id).orElseThrow(() -> new RuntimeException("Session not found"));
    }

    public List<Session> getAllSessions(){
        return sessionRepository.findAll();
    }

    public Session updateSession(Session session){
        return sessionRepository.save(session);
    }

    public void deleteSession(Long id){
        sessionRepository.deleteById(id);
    }

    public List<Session> getSessionsByProfilAndNiveau(Profil profil, Niveau niveau){
        return sessionRepository.findByTypeUserAndNiveauOrderByOrdre(profil, niveau);
    }
}
