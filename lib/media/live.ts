import type { Channels, LiveConfig, PublicLive } from "./types";

export const FACEBOOK_PAGE_DEFAULT =
  "https://www.facebook.com/p/Iglesia-Cana%C3%A1n-El-Refugio-100064516218929/";

export const defaultLive = (): LiveConfig => ({
  isLive: false,
  title: "",
  youtubeUrl: "",
  facebookUrl: "",
  primary: "youtube",
  showInSchedule: true,
  liveSince: 0,
  updatedAt: 0,
});

export const defaultChannels = (): Channels => ({
  youtubeChannelUrl: "",
  facebookPageUrl: FACEBOOK_PAGE_DEFAULT,
});

// Si alguien olvida finalizar la transmision, se apaga sola pasado este tiempo.
export const LIVE_MAX_HOURS = 10;

export function isLiveActive(live: LiveConfig, now: number): boolean {
  if (!live.isLive) return false;
  if (!live.liveSince) return true;
  return now - live.liveSince < LIVE_MAX_HOURS * 3_600_000;
}

export function toPublicLive(
  live: LiveConfig,
  channels: Channels,
  active: boolean,
): PublicLive {
  const direct = { youtube: live.youtubeUrl, facebook: live.facebookUrl };
  const fallback = {
    youtube: channels.youtubeChannelUrl,
    facebook: channels.facebookPageUrl,
  };
  const order: ("youtube" | "facebook")[] =
    live.primary === "youtube" ? ["youtube", "facebook"] : ["facebook", "youtube"];
  const openUrl =
    order.map((p) => direct[p]).find(Boolean) ||
    order.map((p) => fallback[p]).find(Boolean) ||
    "";

  return {
    isLive: active,
    title: live.title,
    youtubeUrl: live.youtubeUrl,
    facebookUrl: live.facebookUrl,
    primary: live.primary,
    openUrl,
  };
}
