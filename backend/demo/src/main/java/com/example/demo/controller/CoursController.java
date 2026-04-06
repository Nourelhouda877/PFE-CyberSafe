package com.example.demo.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.dto.CoursDTO;
import com.example.demo.entity.Cours;
import com.example.demo.service.CoursService;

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

    // ─── DTO Endpoints (for Frontend) ──────────────────────────

    /**
     * GET /api/courses?sessionId=1
     * Returns courses as DTOs with all necessary fields
     */
    @GetMapping("/courses")
    public ResponseEntity<List<CoursDTO>> getCoursesBySession(@RequestParam(required = false) Long sessionId){
        if (sessionId != null) {
            return ResponseEntity.ok(coursService.getCoursDTOBySessionId(sessionId));
        }
        return ResponseEntity.ok(coursService.getAllCoursDTOs());
    }

    /**
     * GET /api/courses/{id}
     * Returns a single course as DTO
     */
    @GetMapping("/courses/{id}")
    public ResponseEntity<CoursDTO> getCourseDTO(@PathVariable Long id){
        return ResponseEntity.ok(coursService.getCoursDTOById(id));
    }

    // ─── Legacy Endpoints (keep for backwards compatibility) ────

    @GetMapping("/session/{sessionId}")
    public List<Cours> getCoursBySession(@PathVariable Long sessionId){
        return coursService.getCoursBySessionId(sessionId);
    }
}

