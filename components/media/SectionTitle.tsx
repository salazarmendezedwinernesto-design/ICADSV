"use client";

import { motion } from "framer-motion";

// Encabezado de seccion, con la misma entrada suave que las demas paginas.
export function SectionTitle({
  kicker,
  title,
  highlight,
  text,
  dark = false,
}: {
  kicker: string;
  title: string;
  highlight: string;
  text?: string;
  dark?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mb-12 text-center sm:mb-16"
    >
      <span className="mb-3 block text-xs font-bold uppercase tracking-[4px] text-[#E11D2E] sm:text-sm">
        {kicker}
      </span>
      <h2
        className={`text-3xl font-extrabold leading-tight sm:text-4xl md:text-5xl ${
          dark ? "text-white" : "text-[#0A0A0A]"
        }`}
      >
        {title} <span className="text-[#E11D2E]">{highlight}</span>
      </h2>
      {text && (
        <p className={`mx-auto mt-4 max-w-2xl ${dark ? "text-white/60" : "text-gray-600"}`}>
          {text}
        </p>
      )}
    </motion.div>
  );
}
