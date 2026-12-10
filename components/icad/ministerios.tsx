"use client";

import { useEffect, useRef } from "react";
import type { MouseEvent, PointerEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteImage } from "@/lib/content/hooks";

interface Ministerio {
  id: string;
  key:
    | "exploradoresDelRey"
    | "misioneritas"
    | "escuelaBiblica"
    | "fraternidadDeVarones"
    | "concilioMisioneroFemenil"
    | "misiones"
    | "embajadoresDeCristo";
  icono: string;
  enlace: string;
}

const ministerios: Ministerio[] = [
  {
    id: "ministerio-1",
    key: "exploradoresDelRey",
    icono: "/assets/ministries/exploradores.png",
    enlace: "/explopage",
  },
  {
    id: "ministerio-2",
    key: "misioneritas",
    icono: "/assets/ministries/Misioneritas.png",
    enlace: "/nuevas-generaciones/misioneritas",
  },
  {
    id: "ministerio-3",
    key: "escuelaBiblica",
    icono: "/assets/ministries/escuela-biblica.png",
    enlace: "/escuelaBiblica",
  },
  {
    id: "ministerio-4",
    key: "fraternidadDeVarones",
    icono: "/assets/ministries/fraternidad-de-varones.png",
    enlace: "/fraternidad",
  },
  {
    id: "ministerio-5",
    key: "concilioMisioneroFemenil",
    icono: "/assets/ministries/CMF.png",
    enlace: "/concilio",
  },
  {
    id: "ministerio-6",
    key: "misiones",
    icono: "/assets/ministries/misiones.png",
    enlace: "/misiones",
  },
  {
    id: "ministerio-7",
    key: "embajadoresDeCristo",
    icono: "/assets/ministries/edc.jpg",
    enlace: "/EDC",
  },
];

function MinisterioLogo({ ministerio, alt }: { ministerio: Ministerio; alt: string }) {
  const src = useSiteImage("home", `ministerios.${ministerio.key}`, ministerio.icono);
  return (
    <Image
      src={src}
      alt={alt}
      fill
      className="object-contain"
      sizes="(max-width: 768px) 96px, 128px"
    />
  );
}

// Carrusel: avanza solo y se puede deslizar con el dedo o arrastrar con el mouse.
const COPIAS = 4;
const VELOCIDAD = 50; // px por segundo

function useCarrusel() {
  const ref = useRef<HTMLDivElement>(null);
  const estado = useRef({ hover: false, toque: false, mouse: false, arrastro: false, x: 0, pausaHasta: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let antes = performance.now();
    let pos = el.scrollWidth / COPIAS;
    el.scrollLeft = pos;

    const mover = (ahora: number) => {
      const e = estado.current;
      const ancho = el.scrollWidth / COPIAS;
      const delta = Math.min(ahora - antes, 50) / 1000;
      antes = ahora;
      // Si el usuario movió el carrusel, continuar desde donde lo dejó
      if (Math.abs(el.scrollLeft - pos) > 2) {
        pos = el.scrollLeft;
        if (!e.mouse) e.pausaHasta = Math.max(e.pausaHasta, ahora + 1000);
      }
      if (!e.hover && !e.toque && !e.mouse && ahora > e.pausaHasta) pos += VELOCIDAD * delta;
      // Salto invisible entre copias para que sea infinito en ambos sentidos
      if (pos < ancho * 0.5) pos += ancho;
      else if (pos >= ancho * 1.5) pos -= ancho;
      if (Math.abs(el.scrollLeft - pos) >= 0.5) el.scrollLeft = pos;
      frame = requestAnimationFrame(mover);
    };
    frame = requestAnimationFrame(mover);
    return () => cancelAnimationFrame(frame);
  }, []);

  const soltar = () => {
    estado.current.mouse = false;
  };

  const eventos = {
    onPointerEnter: (ev: PointerEvent) => {
      if (ev.pointerType === "mouse") estado.current.hover = true;
    },
    onPointerLeave: () => {
      estado.current.hover = false;
      soltar();
    },
    onPointerDown: (ev: PointerEvent) => {
      estado.current.arrastro = false;
      if (ev.pointerType !== "mouse" || ev.button !== 0) return;
      estado.current.mouse = true;
      estado.current.x = ev.clientX;
    },
    onPointerMove: (ev: PointerEvent) => {
      const e = estado.current;
      if (!e.mouse || !ref.current) return;
      const dx = ev.clientX - e.x;
      if (!e.arrastro && Math.abs(dx) < 5) return;
      e.arrastro = true;
      e.x = ev.clientX;
      ref.current.scrollLeft -= dx;
    },
    onPointerUp: soltar,
    onTouchStart: () => {
      estado.current.toque = true;
    },
    onTouchEnd: () => {
      estado.current.toque = false;
      estado.current.pausaHasta = performance.now() + 1500;
    },
    onTouchCancel: () => {
      estado.current.toque = false;
    },
    // Al arrastrar no se debe abrir el ministerio
    onClickCapture: (ev: MouseEvent) => {
      if (estado.current.arrastro) {
        ev.preventDefault();
        ev.stopPropagation();
        estado.current.arrastro = false;
      }
    },
    onDragStart: (ev: MouseEvent) => ev.preventDefault(),
  };

  return { ref, eventos };
}

export function Ministerios() {
  const t = useContentT("app.index.ministerios");
  const { ref, eventos } = useCarrusel();
  return (
    <div className="relative max-w-6xl py-8 sm:py-10 px-4 sm:px-5 mx-auto">
      <h3 className="text-2xl sm:text-3xl font-bold text-center mb-6 sm:mb-8">
        <Tx t={t} k="titulo" />
      </h3>

      <div className="relative overflow-hidden">
        {/* Gradiente difuminado izquierdo */}
        <div className="absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-linear-to-r from-white to-transparent z-10 pointer-events-none" />

        {/* Gradiente difuminado derecho */}
        <div className="absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-linear-to-l from-white to-transparent z-10 pointer-events-none" />

        <div
          ref={ref}
          {...eventos}
          className="flex overflow-x-auto py-3 select-none [scroll-behavior:auto] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {Array.from({ length: COPIAS }, (_, copia) =>
            ministerios.map((ministerio) => (
            <Link
              key={`${copia}-${ministerio.id}`}
              href={ministerio.enlace}
              className="flex shrink-0 items-center justify-center mx-3 sm:mx-6 transition-transform hover:scale-110 duration-300"
              title={t(`lista.${ministerio.key}`)}
            >
              <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32">
                <MinisterioLogo ministerio={ministerio} alt={t(`lista.${ministerio.key}`)} />
              </div>
            </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
