package com.example.demo.service;

import com.example.demo.entity.Cours;
import com.example.demo.repository.CoursRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CoursService {

    private final CoursRepository coursRepository;

    public CoursService(CoursRepository coursRepository){
        this.coursRepository = coursRepository;
    }

    public Cours createCours(Cours cours){
        return coursRepository.save(cours);
    }

    public Cours getCours(Long id){
        return coursRepository.findById(id).orElseThrow(() -> new RuntimeException("Cours not found"));
    }

    public List<Cours> getAllCours(){
        return coursRepository.findAll();
    }

    public Cours updateCours(Cours cours){
        return coursRepository.save(cours);
    }

    public void deleteCours(Long id){
        coursRepository.deleteById(id);
    }

    public List<Cours> getCoursBySessionId(Long sessionId){
        return coursRepository.findBySessionId(sessionId);
    }
}

