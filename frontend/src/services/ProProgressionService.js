import api from '../api/axios';

/**
 * Service pour gérer la progression des niveaux PRO
 * Débutant → Intermédiaire → Expert
 */
class ProProgressionService {

    /**
     * Récupère la progression globale de l'utilisateur
     * @returns {Promise<Object>} Progression par niveau
     */
    async getUserProgression() {
        try {
            const response = await api.get('/api/sessions/pro/progression');
            return response.data;
        } catch (error) {
            console.error('Erreur lors de la récupération de la progression:', error);
            throw error;
        }
    }

    /**
     * Récupère le statut d'un niveau spécifique
     * @param {string} niveau - 'DEBUTANT', 'INTERMEDIAIRE', 'EXPERT'
     * @returns {Promise<Object>} Statut du niveau
     */
    async getLevelStatus(niveau) {
        try {
            const response = await api.get(`/api/sessions/pro/level-status/${niveau}`);
            return response.data;
        } catch (error) {
            console.error(`Erreur lors de la récupération du statut du niveau ${niveau}:`, error);
            throw error;
        }
    }

    /**
     * Marque un niveau comme terminé et passe au niveau suivant
     * @param {string} niveau - Niveau terminé ('DEBUTANT', 'INTERMEDIAIRE', 'EXPERT')
     * @returns {Promise<Object>} Résultat du passage au niveau suivant
     */
    async completeLevelAndAdvance(niveau, score = null, label = null) {
        try {
            const body = {};
            if (score !== null && score !== undefined) {
                body.score = score;
                body.label = label || `Quiz Final Niveau ${
                    niveau === 'DEBUTANT' ? 'Débutant'
                    : niveau === 'INTERMEDIAIRE' ? 'Intermédiaire'
                    : 'Expert'
                }`;
            }
            const response = await api.post(`/api/sessions/pro/level-complete/${niveau}`, body);
            return response.data;
        } catch (error) {
            console.error(`Erreur lors du passage au niveau ${niveau}:`, error);
            throw error;
        }
    }

    /**
     * Vérifie si un niveau est débloqué
     * @param {string} niveau - Niveau à vérifier
     * @param {Object} progression - Données de progression
     * @returns {boolean} True si débloqué
     */
    isLevelUnlocked(niveau, progression) {
        if (!progression || !progression.unlocked) {
            return niveau === 'DEBUTANT'; // Débutant toujours débloqué
        }

        return progression.unlocked[niveau] || false;
    }

    /**
     * Vérifie si un niveau est complété
     * @param {string} niveau - Niveau à vérifier
     * @param {Object} progression - Données de progression
     * @returns {boolean} True si complété
     */
    isLevelCompleted(niveau, progression) {
        if (!progression || !progression[niveau]) {
            return false;
        }

        return progression[niveau].completed || false;
    }

    /**
     * Récupère le niveau actuel de l'utilisateur
     * @param {Object} progression - Données de progression
     * @returns {string} Niveau actuel
     */
    getCurrentLevel(progression) {
        if (!progression) {
            return 'DEBUTANT';
        }

        return progression.currentLevel || 'DEBUTANT';
    }

    /**
     * Calcule le pourcentage de progression pour un niveau
     * @param {string} niveau - Niveau
     * @param {Object} progression - Données de progression
     * @returns {number} Pourcentage (0-100)
     */
    getLevelProgress(niveau, progression) {
        if (!progression || !progression[niveau]) {
            return 0;
        }

        return progression[niveau].percentage || 0;
    }

    /**
     * Récupère les données complètes pour un niveau
     * @param {string} niveau - Niveau
     * @param {Object} progression - Données de progression
     * @returns {Object} Données du niveau
     */
    getLevelData(niveau, progression) {
        if (!progression || !progression[niveau]) {
            return {
                answered: 0,
                total: 0,
                completed: false,
                percentage: 0
            };
        }

        return progression[niveau];
    }

    /**
     * Détermine si l'utilisateur peut passer au niveau suivant
     * @param {string} currentLevel - Niveau actuel
     * @param {Object} progression - Données de progression
     * @returns {boolean} True si peut passer au niveau suivant
     */
    canAdvanceToNextLevel(currentLevel, progression) {
        if (!progression) {
            return false;
        }

        switch (currentLevel) {
            case 'DEBUTANT':
                return this.isLevelCompleted('DEBUTANT', progression);
            case 'INTERMEDIAIRE':
                return this.isLevelCompleted('INTERMEDIAIRE', progression);
            case 'EXPERT':
                return true; // Dernier niveau
            default:
                return false;
        }
    }

    /**
     * Récupère le prochain niveau disponible
     * @param {string} currentLevel - Niveau actuel
     * @param {Object} progression - Données de progression
     * @returns {string|null} Prochain niveau ou null
     */
    getNextLevel(currentLevel, progression) {
        if (!this.canAdvanceToNextLevel(currentLevel, progression)) {
            return null;
        }

        switch (currentLevel) {
            case 'DEBUTANT':
                return 'INTERMEDIAIRE';
            case 'INTERMEDIAIRE':
                return 'EXPERT';
            case 'EXPERT':
                return null;
            default:
                return null;
        }
    }
}

export default new ProProgressionService();
