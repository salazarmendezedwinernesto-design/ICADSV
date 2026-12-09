"use client";

import Image from "next/image";
import { DEFAULT_BANNER_VIDEO } from "@/lib/content/registry";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteImage, useSiteLink } from "@/lib/content/hooks";

export function BannerEscuelaBiblica() {
  const video = useSiteLink("escuelaBiblica", "banner.video", DEFAULT_BANNER_VIDEO) || DEFAULT_BANNER_VIDEO;
  const t = useContentT("app.escuelaBiblica.banner");
  const logo = useSiteImage("escuelaBiblica", "banner.logo", "/assets/ministries/escuela-biblica.png");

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
          <Tx t={t} k="bienvenidos" />
        </span>

        {/* Logo principal: Escuela Bíblica Dominical, centrado */}
        <Image
          src={logo}
          alt="Logo Escuela Bíblica Dominical"
          width={800}
          height={800}
          sizes="(max-width: 640px) 10rem, (max-width: 768px) 13rem, (max-width: 1024px) 18rem, 20rem"
          className="w-32 sm:w-40 md:w-56 h-auto drop-shadow-[0_8px_30px_rgba(0,0,0,0.35)]"
        />

        {/* Botón estilo Ultimex */}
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
