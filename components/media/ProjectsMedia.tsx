"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionTitle } from "./SectionTitle";
import { useLocale, useTranslations } from "next-intl";
import { useMedia } from "./MediaDataProvider";

export default function ProjectsMedia() {
  const { projects, ready } = useMedia();
  const t = useTranslations("app.media.projects");
  const locale = useLocale();
  const fmt = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section
      id="proyectos"
      className="bg-white py-16 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto">
        <SectionTitle
          kicker={t("kicker")}
          title={t("titulo")}
          highlight={t("tituloResaltado")}
          text={t("parrafo")}
          dark={false}
        />

        {!ready ? (
          <div className="mx-auto h-56 max-w-3xl animate-pulse rounded-2xl bg-black/5" />
        ) : projects.length === 0 ? (
          <p className="text-center text-gray-500 py-8">{t("vacio")}</p>
        ) : (
          <div className="relative">
            <div className="absolute left-4 top-0 bottom-0 w-px bg-[#E11D2E]/30 md:left-1/2" />
            <div className="space-y-12">
              {projects.map((p, i) => {
                const left = i % 2 === 0;
                return (
                  <motion.article
                    key={p.id}
                    initial={{ opacity: 0, x: left ? -40 : 40 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.6 }}
                    className={`relative pl-12 md:pl-0 md:grid md:grid-cols-2 md:gap-14 ${
                      left ? "" : "md:[&>*:first-child]:order-2"
                    }`}
                  >
                    <span className="absolute left-4 top-6 h-3 w-3 -translate-x-1/2 rounded-full bg-[#E11D2E] ring-4 ring-white md:left-1/2" />

                    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.image}
                          alt={p.title}
                          loading="lazy"
                          className="h-56 w-full object-cover transition-transform duration-700 hover:scale-105"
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

                    <div className={`pt-6 md:pt-2 ${left ? "md:text-left" : "md:text-left"}`}>
                      <span className="text-xs font-bold uppercase tracking-[3px] text-[#E11D2E]">
                        {fmt.format(new Date(`${p.date}T00:00:00Z`))}
                      </span>
                      <h3 className="mt-2 text-2xl font-extrabold text-[#0A0A0A] leading-snug">
                        {p.title}
                      </h3>
                      {p.description && (
                        <p className="mt-3 leading-relaxed text-gray-600">
                          {p.description}
                        </p>
                      )}
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
