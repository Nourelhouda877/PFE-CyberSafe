// src/services/AttestationService.js
import api from '../api/axios';

const AttestationService = {

  /**
   * Vérifie l'éligibilité + si attestation déjà générée.
   * @returns {{ eligible: boolean, hasAlready: boolean, attestation: object|null }}
   */
  async checkEligibility(userId) {
    const res = await api.get(`/api/attestations/eligibility/${userId}`);
    return res.data;
  },

  /**
   * Génère l'attestation (ou retourne l'existante).
   * @returns {AttestationDTO}
   */
  async generate(userId) {
    const res = await api.post(`/api/attestations/generate/${userId}`);
    return res.data;
  },

  /**
   * Marque l'attestation comme téléchargée.
   */
  async markDownloaded(userId) {
    const res = await api.post(`/api/attestations/mark-downloaded/${userId}`);
    return res.data;
  },

  /**
   * Récupère l'attestation existante.
   */
  async getByUser(userId) {
    const res = await api.get(`/api/attestations/user/${userId}`);
    return res.data;
  },
};

export default AttestationService;
