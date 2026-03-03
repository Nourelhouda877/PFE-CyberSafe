package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Session;
import com.example.demo.service.SessionService;

/**
 * Endpoints that back the public homepage of the React application ("CyberSecurityHomepage").
 *
 * The page simply displays the list of available sessions/courses; no authentication is required.
 */
@RestController
@RequestMapping("/api/homepage")
public class HomepageController {

    private final SessionService sessionService;

    public HomepageController(SessionService sessionService) {
        this.sessionService = sessionService;
    }

    /**
     * Return all sessions in the database.  The frontend will render them on the CyberSecurityHomepage.
     * Example call: GET /api/homepage
     */
    @GetMapping
    public List<Session> getSessions() {
        return sessionService.getAllSessions();
    }
}
