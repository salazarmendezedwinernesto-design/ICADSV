"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale } from "next-intl";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT } from "@/lib/content/hooks";
import { ExternalLink, Play, X } from "lucide-react";
import type { Transmission } from "@/lib/media/types";
import { parseYouTubeId, youtubeThumb } from "@/lib/media/video";
import { SectionTitle } from "./SectionTitle";
import { useMedia } from "./MediaDataProvider";
import { PlayerFrame, playerFor } from "./LiveSectionMedia";

const PAGE_SIZE = 9;

function Thumb({ item, label }: { item: Transmission; label: string }) {
  const id = item.platform === "youtube" ? parseYouTubeId(item.url) : null;
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-[#0A0A0A]">
      {id ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={youtubeThumb(id)}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-end bg-linear-to-br from-[#1a1a1a] to-black p-4">
          <span className="text-xs font-bold uppercase tracking-[4px] text-white/40">
            {label}
          </span>
        </div>
      )}
      <div className="absolute inset-0 bg-black/20 transition-colors duration-300 group-hover:bg-black/40" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E11D2E] text-white opacity-90 shadow-xl transition-transform duration-300 group-hover:scale-110">
          <Play className="h-6 w-6 translate-x-0.5 fill-white" />
        </span>
      </div>
    </div>
  );
}

export default function ArchiveMedia() {
  const t = useContentT("app.media.archive");
  const locale = useLocale();
  const { transmissions, ready } = useMedia();
  // null = todos los programas
  const [program, setProgram] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [open, setOpen] = useState<Transmission | null>(null);

  // Los programas salen de lo que se escribe en el panel: si agregas uno nuevo,
  // aparece solo como filtro.
  const programs = useMemo(
    () =>
      Array.from(new Set(transmissions.map((x) => x.program))).sort((a, b) =>
        a.localeCompare(b, locale),
      ),
    [transmissions, locale],
  );

  const filtered = useMemo(
    () =>
      transmissions.filter((x) => program === null || x.program === program),
    [transmissions, program],
  );

  // Agrupadas por dia (ya vienen ordenadas de la mas reciente a la mas antigua).
  const groups = useMemo(() => {
    const map = new Map<string, Transmission[]>();
    for (const item of filtered.slice(0, visible)) {
      map.set(item.date, [...(map.get(item.date) ?? []), item]);
    }
    return Array.from(map.entries());
  }, [filtered, visible]);

  const dayFmt = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }),
    [locale],
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  function select(item: Transmission) {
    const src = playerFor(item.platform, item.url);
    if (src?.kind === "iframe") setOpen(item);
    else window.open(item.url, "_blank", "noopener,noreferrer");
  }

  const chip = (active: boolean) =>
    `px-5 py-2 text-xs font-bold uppercase tracking-[2px] transition-colors ${
      active ? "bg-[#0A0A0A] text-white" : "text-[#0A0A0A]/60 hover:text-[#0A0A0A]"
    }`;

  const programLabel = (p: string) => p || t("categorias.otro");
  const modalSource = open ? playerFor(open.platform, open.url) : null;

  return (
    <section
      id="transmisiones"
      className="bg-[#F8F9FA] py-16 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionTitle
          kicker={t("kicker")}
          title={t("titulo")}
          highlight={t("tituloResaltado")}
          text={t("parrafo")}
        />

        {!ready ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-72 animate-pulse rounded-2xl bg-black/5" />
            ))}
          </div>
        ) : transmissions.length === 0 ? (
          <p className="text-center text-gray-500 py-12"><Tx t={t} k="vacio" /></p>
        ) : (
          <>
            <div className="mb-12 flex flex-col items-center gap-4">
              <div className="flex flex-wrap justify-center gap-1">
                {[null, ...programs].map((p) => (
                  <button
                    key={p ?? "__all"}
                    onClick={() => {
                      setProgram(p);
                      setVisible(PAGE_SIZE);
                    }}
                    className={chip(program === p)}
                  >
                    {p === null ? t("todas") : programLabel(p)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-12">
              {groups.map(([date, items]) => (
                <motion.div
                  key={date}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="mb-5 flex items-center gap-4">
                    <span className="h-6 w-1 bg-[#E11D2E]" />
                    <h3 className="text-lg font-extrabold text-[#0A0A0A] first-letter:uppercase sm:text-xl">
                      {dayFmt.format(new Date(`${date}T00:00:00Z`))}
                    </h3>
                    <span className="h-px flex-1 bg-black/10" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => select(item)}
                        className="group text-left overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      >
                        <Thumb item={item} label={t(`plataformas.${item.platform}`)} />
                        <div className="p-5">
                          <div className="flex items-center justify-between gap-3 text-[11px] font-bold uppercase tracking-[2px]">
                            <span className="truncate text-[#E11D2E]">
                              {programLabel(item.program)}
                            </span>
                            <span className="shrink-0 text-gray-400">
                              <Tx t={t} k={`plataformas.${item.platform}`} />
                            </span>
                          </div>
                          <h4 className="mt-2 font-extrabold text-[#0A0A0A] leading-snug line-clamp-2">
                            {item.title}
                          </h4>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="text-center text-gray-500 py-12"><Tx t={t} k="sinResultados" /></p>
            )}

            {visible < filtered.length && (
              <div className="mt-12 flex justify-center">
                <button
                  onClick={() => setVisible((v) => v + PAGE_SIZE)}
                  className="inline-flex items-center justify-center px-8 py-4 bg-[#0A0A0A] text-white font-bold uppercase tracking-wider hover:bg-[#E11D2E] transition-all"
                >
                  <Tx t={t} k="verMas" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {open && modalSource?.kind === "iframe" && (
          <motion.div
            key="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-4xl overflow-hidden rounded-2xl bg-[#0A0A0A] ring-1 ring-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-video w-full bg-black">
                <PlayerFrame src={modalSource.src} title={open.title} />
              </div>
              <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#E11D2E]">
                    {programLabel(open.program)}
                  </p>
                  <h3 className="truncate font-extrabold text-white">{open.title}</h3>
                  <a
                    href={open.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs text-white/50 hover:text-white"
                  >
                    <Tx t={t} k="abrirOriginal" /> <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <button
                  onClick={() => setOpen(null)}
                  aria-label={t("cerrar")}
                  className="shrink-0 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#E11D2E]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
