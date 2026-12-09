"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { useLocale } from "next-intl";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT } from "@/lib/content/hooks";
import type { Project } from "@/lib/media/types";
import { useMedia } from "./MediaDataProvider";

// Tarjetas numeradas con el mismo estilo que el "Codigo de honor" de Exploradores
// (fondo crema con puntos, tarjetas que suben al pasar el mouse), en los colores de Media.
export function ProjectsView({ projects, ready }: { projects: Project[]; ready: boolean }) {
  const t = useContentT("app.media.projects");
  const locale = useLocale();
  const fmt = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      id="proyectos"
      className="relative overflow-hidden bg-[#F9F7F2] px-6 py-16 sm:px-8 sm:py-20 md:py-24"
    >
      {/* Decoracion de fondo sutil */}
      <div className="pointer-events-none absolute left-0 top-0 h-full w-full bg-[radial-gradient(#0A0A0A_1px,transparent_1px)] bg-size-[24px_24px] opacity-5" />

      <div className="relative mx-auto max-w-7xl">
        <div className="mx-auto mb-16 max-w-3xl text-center sm:mb-20">
          <span className="mb-3 block text-xs font-bold uppercase tracking-[4px] text-[#E11D2E] sm:text-sm">
            {t("kicker")}
          </span>
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-6 text-4xl font-extrabold uppercase tracking-tighter text-[#0A0A0A] sm:text-5xl"
          >
            {t("titulo")} <span className="text-[#E11D2E]">{t("tituloResaltado")}</span>
          </motion.h2>
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: "8rem" }}
            viewport={{ once: true }}
            className="mx-auto h-1.5 rounded-full bg-[#E11D2E]"
          />
          {t("parrafo") && (
            <p className="mx-auto mt-6 max-w-2xl text-gray-600">{t("parrafo")}</p>
          )}
        </div>

        {!ready ? (
          <div className="mx-auto h-56 max-w-3xl animate-pulse rounded-2xl bg-black/5" />
        ) : projects.length === 0 ? (
          <p className="py-8 text-center text-gray-500">
            <Tx t={t} k="vacio" />
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <motion.article
                key={p.id}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                whileHover={{ y: -10, transition: { duration: 0.2 } }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: (i % 3) * 0.1 }}
                className="group relative flex flex-col rounded-2xl border border-gray-200 bg-white shadow-xl transition-all duration-300 hover:border-[#E11D2E]"
              >
                {/* Indicador de numero */}
                <div className="absolute -left-4 -top-4 z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-[#0A0A0A] font-black text-[#F9F7F2] shadow-lg transition-colors group-hover:bg-[#E11D2E]">
                  {String(i + 1).padStart(2, "0")}
                </div>

                <div className="overflow-hidden rounded-t-2xl">
                  {p.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.image}
                      alt={p.title}
                      loading="lazy"
                      className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-56 w-full items-center justify-center bg-black">
                      <Image
                        src="/assets/media/crew-logo.png"
                        alt=""
                        width={200}
                        height={200}
                        className="h-40 w-40 object-contain opacity-80"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-8">
                  <span className="text-xs font-bold uppercase tracking-[3px] text-[#E11D2E]">
                    {fmt.format(new Date(`${p.date}T00:00:00Z`))}
                  </span>
                  <h3 className="mt-3 text-xl font-bold uppercase leading-snug text-[#0A0A0A] transition-colors group-hover:text-[#E11D2E]">
                    {p.title}
                  </h3>
                  {p.description && (
                    <p className="mt-3 text-sm leading-relaxed text-gray-600">{p.description}</p>
                  )}

                  {/* Detalle visual inferior */}
                  <div className="mt-auto pt-6">
                    <div className="h-1 w-8 bg-gray-100 transition-colors group-hover:bg-[#E11D2E]" />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ProjectsMedia() {
  const { projects, ready } = useMedia();
  return <ProjectsView projects={projects} ready={ready} />;
}
