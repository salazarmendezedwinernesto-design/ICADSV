"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { SectionTitle } from "./SectionTitle";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT } from "@/lib/content/hooks";
import { ExternalLink, Radio } from "lucide-react";
import type { Platform } from "@/lib/media/types";
import {
  facebookEmbedUrl,
  isFacebookVideoUrl,
  parseYouTubeId,
  youtubeEmbedUrl,
} from "@/lib/media/video";
import { useLive, useMedia } from "./MediaDataProvider";

type PlayerSource =
  | { kind: "iframe"; src: string }
  | { kind: "link"; url: string }
  | null;

export function playerFor(platform: Platform, url: string): PlayerSource {
  if (!url) return null;
  if (platform === "youtube") {
    const id = parseYouTubeId(url);
    return id
      ? { kind: "iframe", src: youtubeEmbedUrl(id) }
      : { kind: "link", url };
  }
  return isFacebookVideoUrl(url)
    ? { kind: "iframe", src: facebookEmbedUrl(url) }
    : { kind: "link", url };
}

export function PlayerFrame({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      src={src}
      title={title}
      loading="lazy"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
      className="absolute inset-0 h-full w-full border-0"
    />
  );
}

export default function LiveSectionMedia() {
  const t = useContentT("app.media.live");
  const live = useLive();
  const { channels } = useMedia();
  const [picked, setPicked] = useState<Platform | null>(null);

  const available = useMemo<Platform[]>(() => {
    const list: Platform[] = [];
    if (live.youtubeUrl) list.push("youtube");
    if (live.facebookUrl) list.push("facebook");
    return list;
  }, [live.youtubeUrl, live.facebookUrl]);

  const platform: Platform | null =
    picked && available.includes(picked)
      ? picked
      : available.includes(live.primary)
        ? live.primary
        : (available[0] ?? null);

  // Solo se muestra mientras hay una transmision activa.
  if (!live.isLive) return null;

  const source: PlayerSource = platform
    ? playerFor(platform, platform === "youtube" ? live.youtubeUrl : live.facebookUrl)
    : null;
  const titleText = live.title || t("tituloPorDefecto");

  return (
    <section
      id="en-vivo"
      className="relative overflow-hidden bg-[#0A0A0A] py-16 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="relative max-w-5xl mx-auto">
        <SectionTitle
          kicker={t("kicker")}
          title={t("titulo")}
          highlight={t("tituloResaltado")}
          dark
        />

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="absolute -top-3 -left-3 h-full w-full rounded-2xl border-2 border-[#E11D2E]" />
          <div className="relative overflow-hidden rounded-2xl bg-black ring-1 ring-white/10 shadow-2xl">
            {available.length > 1 && (
              <div className="flex gap-1 border-b border-white/10 bg-[#111] p-2">
                {available.map((p) => (
                  <button
                    key={p}
                    onClick={() => setPicked(p)}
                    className={`px-5 py-2 text-xs font-bold uppercase tracking-[2px] transition-colors ${
                      platform === p
                        ? "rounded-lg bg-[#E11D2E] text-white"
                        : "text-white/60 hover:text-white"
                    }`}
                  >
                    {t(p)}
                  </button>
                ))}
              </div>
            )}

            <div className="relative aspect-video w-full bg-black">
              {source?.kind === "iframe" && (
                <PlayerFrame key={source.src} src={source.src} title={titleText} />
              )}
              {source?.kind === "link" && (
                <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
                  <Radio className="h-10 w-10 text-[#E11D2E]" />
                  <p className="text-white/80 max-w-sm"><Tx t={t} k="verEnPlataforma" /></p>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#E11D2E] px-7 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors"
                  >
                    <Tx t={t} k="abrir" /> <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              )}
              {!source && (
                <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
                  <Radio className="h-10 w-10 text-[#E11D2E]" />
                  <p className="text-white/80 max-w-sm"><Tx t={t} k="verEnPlataforma" /></p>
                  {(channels.youtubeChannelUrl || channels.facebookPageUrl) && (
                    <a
                      href={channels.youtubeChannelUrl || channels.facebookPageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-[#E11D2E] px-7 py-3 text-sm font-bold uppercase tracking-wider text-white hover:bg-white hover:text-black transition-colors"
                    >
                      <Tx t={t} k="abrir" /> <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 border-t border-white/10 bg-[#111] px-5 py-4">
              <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#E11D2E] px-3 py-1 text-[11px] font-bold uppercase tracking-[2px] text-white">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                </span>
                <Tx t={t} k="estadoEnVivo" />
              </span>
              <h3 className="truncate font-bold text-white">{titleText}</h3>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
