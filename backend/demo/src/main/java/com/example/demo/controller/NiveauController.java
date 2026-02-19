package com.example.demo.controller;

import com.example.demo.dto.MiniQuizSubmission;
import com.example.demo.dto.NiveauResponse;
import com.example.demo.service.NiveauService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/niveau")
public class NiveauController {

    private final NiveauService niveauService;

    public NiveauController(NiveauService niveauService) {
        this.niveauService = niveauService;
    }

    @PostMapping("/evaluate")
    public NiveauResponse evaluate(@RequestBody MiniQuizSubmission submission) {
        return niveauService.evaluateMiniQuiz(submission);
    }
}
