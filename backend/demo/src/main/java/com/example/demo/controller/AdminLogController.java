package com.example.demo.controller;

import com.example.demo.entity.AdminLog;
import com.example.demo.service.AdminLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * GET /api/admin/logs           → tous les logs (desc)
 * GET /api/admin/logs/recent?limit=20 → derniers N logs
 * GET /api/admin/logs/stats     → stats agrégées
 * GET /api/admin/logs/type/{type} → filtré par type de ressource
 */
@RestController
@RequestMapping("/api/admin/logs")
public class AdminLogController {

    private final AdminLogService adminLogService;

    public AdminLogController(AdminLogService adminLogService) {
        this.adminLogService = adminLogService;
    }

    @GetMapping
    public ResponseEntity<List<AdminLog>> getAllLogs() {
        return ResponseEntity.ok(adminLogService.getAllLogs());
    }

    @GetMapping("/recent")
    public ResponseEntity<List<AdminLog>> getRecentLogs(
            @RequestParam(defaultValue = "20") int limit) {
        return ResponseEntity.ok(adminLogService.getRecentLogs(limit));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        return ResponseEntity.ok(adminLogService.getStats());
    }

    @GetMapping("/type/{type}")
    public ResponseEntity<List<AdminLog>> getByType(@PathVariable String type) {
        return ResponseEntity.ok(adminLogService.getLogsByResourceType(type.toUpperCase()));
    }

    @GetMapping("/since/{days}")
    public ResponseEntity<List<AdminLog>> getSince(@PathVariable int days) {
        return ResponseEntity.ok(adminLogService.getLogsSince(days));
    }
}