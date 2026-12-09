"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteImage } from "@/lib/content/hooks";

export default function AboutMedia() {
  const t = useContentT("app.media.about");
  const foto = useSiteImage("media", "about.foto", "/assets/media/equipo.jpg");
  const paragraphs = [t("parrafo1"), t("parrafo2"), t("parrafo3")];

  return (
    <section
      id="nosotros"
      className="bg-white py-16 sm:py-20 md:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-center">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[4px] uppercase text-[#E11D2E] mb-3">
            <Tx t={t} k="kicker" />
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-6 text-[#0A0A0A] leading-tight">
            <Tx t={t} k="titulo" /> <span className="text-[#E11D2E]"><Tx t={t} k="tituloResaltado" /></span>
          </h2>
          <div className="space-y-4">
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className={`text-base sm:text-lg leading-relaxed ${
                  i === 0 ? "text-gray-800" : "text-gray-600"
                }`}
              >
                {p}
              </p>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative"
        >
          <div className="absolute -top-3 -right-3 w-full h-full rounded-2xl border-2 border-[#E11D2E]" />
          <div className="relative overflow-hidden rounded-2xl shadow-2xl ring-1 ring-black/5">
            <Image
              src={foto}
              alt={t("fotoAlt")}
              width={1280}
              height={960}
              sizes="(max-width: 768px) 100vw, 560px"
              className="w-full h-auto object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-black/85 to-transparent px-5 py-4">
              <p className="text-white text-sm sm:text-base font-medium">
                <Tx t={t} k="fotoCaption" />
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
