package com.example.demo.controller;

import com.example.demo.entity.Cours;
import com.example.demo.service.CoursService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cours")
public class CoursController {

    private final CoursService coursService;

    public CoursController(CoursService coursService){
        this.coursService = coursService;
    }

    @PostMapping
    public Cours createCours(@RequestBody Cours cours){
        return coursService.createCours(cours);
    }

    @GetMapping("/{id}")
    public Cours getCours(@PathVariable Long id){
        return coursService.getCours(id);
    }

    @GetMapping
    public List<Cours> getAllCours(){
        return coursService.getAllCours();
    }

    @PutMapping
    public Cours updateCours(@RequestBody Cours cours){
        return coursService.updateCours(cours);
    }

    @DeleteMapping("/{id}")
    public void deleteCours(@PathVariable Long id){
        coursService.deleteCours(id);
    }

    @GetMapping("/session/{sessionId}")
    public List<Cours> getCoursBySession(@PathVariable Long sessionId){
        return coursService.getCoursBySessionId(sessionId);
    }
}

