package com.example.demo.service;

import java.util.List;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.example.demo.recommendation.TavilyResourceService;

/**
 * TavilyService — Facade de compatibilité (non-régression).
 *
 * L'implémentation réelle a été déplacée dans
 * com.example.demo.recommendation.TavilyResourceService
 * qui sépare clairement les articles et les vidéos YouTube.
 *
 * Ce bean conserve l'ancienne API pour ne pas casser
 * les éventuels autres appelants.
 */
@Service
public class TavilyService {

    private static final Logger log = LoggerFactory.getLogger(TavilyService.class);

    private final TavilyResourceService delegate;

    public TavilyService(TavilyResourceService delegate) {
        this.delegate = delegate;
    }

    /**
     * Conserve l'ancienne signature pour compatibilité.
     * Délègue au nouveau TavilyResourceService.
     */
    public List<Map<String, Object>> searchResources(
            List<String> weakPoints,
            List<String> competenceTags,
            String userRole,
            String langue) {
        log.debug("[TavilyService] Délégation vers TavilyResourceService");
        return delegate.searchResources(weakPoints, competenceTags, userRole, null);
    }
}

