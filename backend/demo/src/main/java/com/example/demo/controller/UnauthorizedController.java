package com.example.demo.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.payload.ApiResponse;

/**
 * Simple endpoint that the React application can hit when it receives a 403 from the backend.
 * It returns a consistent JSON payload instead of an HTML page.
 */
@RestController
public class UnauthorizedController {

    @GetMapping("/unauthorized")
    public ResponseEntity<ApiResponse> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(new ApiResponse(false, "Accès restreint – vous n'avez pas la permission"));
    }
}
