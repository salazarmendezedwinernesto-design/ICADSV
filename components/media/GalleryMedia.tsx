"use client";

import { SectionTitle } from "./SectionTitle";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useContentT } from "@/lib/content/hooks";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useMedia } from "./MediaDataProvider";

export default function GalleryMedia() {
  const { gallery: photos } = useMedia();
  const t = useContentT("app.media.gallery");
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") setIndex((i) => (i === null ? i : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [index, photos.length]);

  if (photos.length === 0) return null;
  const current = index !== null ? photos[index] : null;

  return (
    <section
      id="galeria"
      className="bg-[#0A0A0A] py-16 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionTitle
          kicker={t("kicker")}
          title={t("titulo")}
          highlight={t("tituloResaltado")}
          text={t("parrafo")}
          dark={true}
        />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          {photos.map((p, i) => (
            <motion.button
              key={p.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 6) * 0.06, duration: 0.4 }}
              onClick={() => setIndex(i)}
              className={`group relative overflow-hidden rounded-2xl ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:ring-[#E11D2E] ${
                photos.length > 3 && i % 5 === 0 ? "col-span-2 row-span-2" : ""
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={p.caption || t("fotoAlt")}
                loading="lazy"
                className="h-full w-full min-h-40 sm:min-h-52 object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              {p.caption && (
                <p className="absolute bottom-3 left-4 right-4 translate-y-2 text-left text-sm font-medium text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {p.caption}
                </p>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {current && (
          <motion.div
            key="lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={() => setIndex(null)}
          >
            <button
              onClick={() => setIndex(null)}
              aria-label={t("cerrar")}
              className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#E11D2E]"
            >
              <X className="h-6 w-6" />
            </button>
            {photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i === null ? i : (i - 1 + photos.length) % photos.length));
                  }}
                  aria-label={t("anterior")}
                  className="absolute left-3 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#E11D2E]"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setIndex((i) => (i === null ? i : (i + 1) % photos.length));
                  }}
                  aria-label={t("siguiente")}
                  className="absolute right-3 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-[#E11D2E]"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
            <AnimatePresence mode="wait">
              <motion.figure
                key={current.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="max-h-full max-w-5xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={current.src}
                  alt={current.caption || t("fotoAlt")}
                  className="max-h-[80vh] w-auto rounded-xl object-contain"
                />
                {current.caption && (
                  <figcaption className="mt-3 text-center text-sm text-white/70">
                    {current.caption}
                  </figcaption>
                )}
              </motion.figure>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
