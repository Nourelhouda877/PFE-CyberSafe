// src/services/ChatbotService.js

import api from '../api/axios';

/**
 * Envoie un message au chatbot.
 */
export async function sendChatMessage(message, history = []) {
  try {
    const response = await api.post('/api/chatbot/message', { message, history });
    return response.data;
  } catch (error) {
    console.error('Chatbot API error:', error);
    return {
      reply: 'Je rencontre des difficultés techniques. Veuillez réessayer dans quelques instants.',
      offTopic: false,
      error: error?.response?.data?.message || error.message,
    };
  }
}

/**
 * Récupère l'historique des conversations de l'utilisateur connecté.
 * @returns {Promise<Array>} liste de {id, userMessage, botResponse, timestamp}
 */
export async function fetchChatHistory() {
  try {
    const response = await api.get('/api/chatbot/history');
    return response.data;
  } catch (error) {
    console.error('Chatbot history error:', error);
    return [];
  }
}

/**
 * Efface tout l'historique de l'utilisateur connecté.
 */
export async function clearChatHistory() {
  try {
    await api.delete('/api/chatbot/history');
    return true;
  } catch (error) {
    console.error('Clear history error:', error);
    return false;
  }
}

