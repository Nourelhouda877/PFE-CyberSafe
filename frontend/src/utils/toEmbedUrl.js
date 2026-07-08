/**
 * Convertit une URL YouTube (watch / youtu.be / embed) en URL embed pour iframe.
 * Si ce n'est pas YouTube, retourne l'URL telle quelle.
 */
export function toEmbedUrl(url) {
  if (!url) return "";
  // Déjà en format embed
  if (url.includes("youtube.com/embed/")) return url;
  // Format watch?v=ID
  if (url.includes("youtube.com/watch")) {
    const match = url.match(/[?&]v=([^&]+)/);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  // Format court youtu.be/ID
  if (url.includes("youtu.be/")) {
    const match = url.match(/youtu\.be\/([^?&]+)/);
    if (match) return `https://www.youtube.com/embed/${match[1]}`;
  }
  return url;
}
