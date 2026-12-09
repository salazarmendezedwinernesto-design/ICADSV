"use client";

import Image from "next/image";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteImage } from "@/lib/content/hooks";

export default function SignificadoEmblema() {
  const t = useContentT("app.explopage.significadoEmblema");
  const emblema = useSiteImage("exploradores", "significadoEmblema.emblema", "/assets/ministries/exploradores.png");
  const puntos = [
    { key: "dorados", color: "#F2B705" },
    { key: "rojos", color: "#C8102E" },
    { key: "azules", color: "#1E3A8A" },
  ] as const;

  return (
    <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div className="flex justify-center order-1 md:order-0">
          <div className="relative w-56 h-56 sm:w-64 sm:h-64">
            <Image
              src={emblema}
              alt={t("fotoAlt")}
              fill
              className="object-contain"
              sizes="256px"
            />
          </div>
        </div>

        <div>
          <span className="inline-block text-xs sm:text-sm font-bold tracking-[4px] uppercase text-[#C8102E] mb-3">
            <Tx t={t} k="kicker" />
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold mb-4 text-[#0B1F4D] leading-tight">
            <Tx t={t} k="titulo" />
          </h2>
          <p className="text-base text-gray-600 mb-8 leading-relaxed">
            <Tx t={t} k="parrafo" />
          </p>

          <div className="space-y-5">
            {puntos.map((p) => (
              <div key={p.key} className="flex gap-4">
                <span
                  className="mt-1 w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: p.color }}
                />
                <div>
                  <h3 className="font-bold text-[#0B1F4D]">
                    <Tx t={t} k={`puntos.${p.key}.titulo`} />
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    <Tx t={t} k={`puntos.${p.key}.texto`} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
