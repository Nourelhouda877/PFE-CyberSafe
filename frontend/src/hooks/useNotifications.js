// ═══════════════════════════════════════════════════════════════
// useNotifications.js — Hook React pour les notifications BDD
// Usage: const { notifications, unreadCount, addNotification,
//               markAllRead, markRead, deleteNotif, refresh } = useNotifications();
// ═══════════════════════════════════════════════════════════════
import { useState, useEffect, useCallback } from "react";
import api from "../api/axios";

export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);

  // ── Charger depuis BDD ────────────────────────────────────────
  const refresh = useCallback(async () => {
    try {
      const res = await api.get("/api/notifications");
      const data = Array.isArray(res.data) ? res.data : [];
      // Transformer en format compatible avec l'UI existante
      setNotifications(data.map(n => ({
        id:     n.id,
        icon:   n.icon   || "🔔",
        text:   n.message,
        type:   n.type   || "INFO",
        read:   n.isRead,
        time:   formatTime(n.createdAt),
      })));
      setUnreadCount(data.filter(n => !n.isRead).length);
    } catch (e) {
      // Non authentifié ou erreur réseau → ignorer silencieusement
    }
  }, []);

  // Charger au montage + toutes les 30s
  useEffect(() => {
    setTimeout(refresh, 0);
    const interval = setInterval(refresh, 30_000);
    return () => clearInterval(interval);
}, [refresh]);

  // ── Ajouter une notification (POST BDD) ───────────────────────
  const addNotification = useCallback(async (text, icon = "🔔", type = "INFO") => {
    // Optimistic update
    const tempId = Date.now();
    const tempNotif = { id: tempId, icon, text, type, read: false, time: "À l'instant" };
    setNotifications(prev => [tempNotif, ...prev.slice(0, 19)]);
    setUnreadCount(prev => prev + 1);

    try {
      await api.post("/api/notifications", { icon, message: text, type });
      // Rafraîchir pour avoir les vrais IDs BDD
      refresh();
    } catch (e) {
      // Garder l'optimistic update si erreur
    }
  }, [refresh]);

  // ── Marquer toutes comme lues ─────────────────────────────────
  const markAllRead = useCallback(async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
    try {
      await api.put("/api/notifications/read-all");
    } catch (e) {}
  }, []);

  // ── Marquer une comme lue ─────────────────────────────────────
  const markRead = useCallback(async (notifId) => {
    setNotifications(prev => prev.map(n =>
      n.id === notifId ? { ...n, read: true } : n
    ));
    setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      await api.put(`/api/notifications/${notifId}/read`);
    } catch (e) {}
  }, []);

  // ── Supprimer une notification ────────────────────────────────
  const deleteNotif = useCallback(async (notifId) => {
    const notif = notifications.find(n => n.id === notifId);
    setNotifications(prev => prev.filter(n => n.id !== notifId));
    if (notif && !notif.read) setUnreadCount(prev => Math.max(0, prev - 1));
    try {
      await api.delete(`/api/notifications/${notifId}`);
    } catch (e) {}
  }, [notifications]);

  return { notifications, unreadCount, addNotification, markAllRead, markRead, deleteNotif, refresh };
}

// ── Helper: formater la date ──────────────────────────────────
function formatTime(isoDate) {
  if (!isoDate) return "Maintenant";
  const d = new Date(isoDate);
  const now = new Date();
  const diffMs = now - d;
  const diffMin = Math.floor(diffMs / 60_000);
  if (diffMin < 1)  return "À l'instant";
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24)   return `Il y a ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  return `Il y a ${diffD} jour${diffD > 1 ? "s" : ""}`;
}