"use client";

import Image from "next/image";
import { DEFAULT_BANNER_VIDEO } from "@/lib/content/registry";
import { useSiteLink } from "@/lib/content/hooks";

// Banner con la misma estructura que el de las demas paginas de ministerio:
// video de fondo, overlay oscuro y el logo del ministerio.
export default function HeroMedia() {
  const video = useSiteLink("media", "banner.video", DEFAULT_BANNER_VIDEO) || DEFAULT_BANNER_VIDEO;
  return (
    <section className="relative h-screen overflow-hidden bg-black">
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

      {/* Logo (mix-blend-screen oculta cualquier fondo negro del logo) */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4 mix-blend-screen">
        <Image
          src="/assets/media/crew-logo.png"
          alt="ICAD Crew"
          width={600}
          height={600}
          sizes="(max-width: 600px) 8rem, (max-width: 768px) 12rem, (max-width: 1024px) 14rem, 16rem"
          preload
          className="w-32 sm:w-40 md:w-44 lg:w-52 xl:w-60 h-auto"
        />
      </div>
    </section>
  );
}
