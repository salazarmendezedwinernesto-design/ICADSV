"use client";

import Image from "next/image";
import { DEFAULT_BANNER_VIDEO } from "@/lib/content/registry";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteImage, useSiteLink } from "@/lib/content/hooks";

export function BannerMisioneritas() {
  const video = useSiteLink("misioneritas", "banner.video", DEFAULT_BANNER_VIDEO) || DEFAULT_BANNER_VIDEO;
  const t = useContentT("app.misioneritas.banner");
  const logo = useSiteImage("misioneritas", "banner.logo", "/assets/ministries/Misioneritas.png");
  return (
    <section className="relative h-screen overflow-hidden">
      {/* Video de fondo */}
      <video
        key={video}
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 w-full h-full object-cover"
      >
        <source src={video} type="video/mp4" />
      </video>

      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60" />

      {/* Contenido */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4">
        {/* Texto superior */}
        <span className="mb-6 text-sm md:text-lg tracking-[8px] text-white uppercase font-medium">
          <Tx t={t} k="bienvenidas" />
        </span>

        {/* Logo principal: Misioneritas, centrado */}
        <div className="relative">
          <Image
            src={logo}
            alt={t("logoAlt")}
            width={800}
            height={800}
            sizes="(max-width: 640px) 8rem, (max-width: 768px) 10rem, (max-width: 1024px) 12rem, 14rem"
            className="relative h-auto w-28 sm:w-36 md:w-44 drop-shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
          />
        </div>

        {/* Botón estilo blanco */}
        <a
          href="#descripcion"
          className="group relative mt-10 inline-flex items-center justify-center px-10 py-4 text-sm md:text-base uppercase tracking-[3px] text-white"
        >
          {/* Esquina superior izquierda */}
          <span className="absolute -top-2 -left-2 w-6 h-6 border-l-2 border-t-2 border-white transition-all duration-300 group-hover:w-8 group-hover:h-8"></span>

          {/* Esquina inferior derecha */}
          <span className="absolute -bottom-2 -right-2 w-6 h-6 border-r-2 border-b-2 border-white transition-all duration-300 group-hover:w-8 group-hover:h-8"></span>

          <span className="relative z-10"><Tx t={t} k="saberMas" /></span>
        </a>
      </div>
    </section>
  );
}
