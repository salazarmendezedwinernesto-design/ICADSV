"use client";

import { Tx } from "@/components/site-editor/Tx";
import { useContentT, useSiteLink } from "@/lib/content/hooks";
import { DEFAULT_MAP_EMBED, MAP_EMBED_PREFIX } from "@/lib/content/registry";

export default function Location() {
  const t = useContentT("app.index.ubicacion");
  const mapaGuardado = useSiteLink("home", "ubicacion.mapa", DEFAULT_MAP_EMBED);
  // Solo se aceptan mapas de Google; cualquier otra cosa vuelve al mapa original.
  const mapa = mapaGuardado.startsWith(MAP_EMBED_PREFIX) ? mapaGuardado : DEFAULT_MAP_EMBED;
  return (
    <div className="bg-white">
      <div className="relative max-w-6xl py-12 sm:py-20 md:py-28 px-4 sm:px-5 mx-auto">
        <div className="flex flex-col">
          {/* Título */}
          <div className="mb-8 md:mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold mb-4 text-center md:text-left">
              <Tx t={t} k="titulo" />
            </h2>
            <p className="text-base sm:text-lg text-gray-600 text-center md:text-left">
              <Tx t={t} k="descripcion" />
            </p>
          </div>

          {/* Mapa */}
          <div
            id="seccion-mapa"
            className="w-full rounded-lg shadow-lg overflow-hidden scroll-mt-28"
          >
            <div
              className="relative w-full"
              style={{ paddingBottom: "56.25%" }}
            >
              <iframe
                src={mapa}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  border: 0,
                }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={t("tituloMapa")}
              ></iframe>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
