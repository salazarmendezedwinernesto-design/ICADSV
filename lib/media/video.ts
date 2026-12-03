// Utilidades para enlaces de YouTube / Facebook (sirven en servidor y cliente).

export function normalizeHttpUrl(value: string): string {
  const v = (value || "").trim();
  if (!v) return "";
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return "";
    return u.toString();
  } catch {
    return "";
  }
}

export function parseYouTubeId(value: string): string | null {
  const url = normalizeHttpUrl(value);
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.split("/").filter(Boolean)[0];
      return id && /^[\w-]{11}$/.test(id) ? id : null;
    }
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      const v = u.searchParams.get("v");
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const parts = u.pathname.split("/").filter(Boolean);
      if (["live", "embed", "shorts", "v"].includes(parts[0])) {
        const id = parts[1];
        return id && /^[\w-]{11}$/.test(id) ? id : null;
      }
    }
  } catch {
    /* ignorar */
  }
  return null;
}

export const youtubeEmbedUrl = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;

export const youtubeThumb = (id: string) =>
  `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export const youtubeWatchUrl = (id: string) =>
  `https://www.youtube.com/watch?v=${id}`;

// Facebook solo permite incrustar videos concretos (no la pagina completa).
export function isFacebookVideoUrl(value: string): boolean {
  const url = normalizeHttpUrl(value);
  if (!url) return false;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "fb.watch") return true;
    if (host === "facebook.com" || host === "fb.com") {
      return (
        /\/videos\//.test(u.pathname) ||
        /\/reel\//.test(u.pathname) ||
        u.pathname.startsWith("/watch") ||
        u.pathname.startsWith("/video")
      );
    }
  } catch {
    /* ignorar */
  }
  return false;
}

export const facebookEmbedUrl = (value: string) =>
  `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
    normalizeHttpUrl(value),
  )}&show_text=false&width=1280`;
