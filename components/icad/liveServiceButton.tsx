"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useMediaState } from "@/components/media/MediaDataProvider";
import { toPublicLive } from "@/lib/media/live";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT } from "@/lib/content/hooks";
import { svClock } from "@/lib/content/serviceTimes";

// Indica si hay una transmision activa y es el culto de hoy.
function useLiveToday(dayOfWeek: number) {
  // Dia de hoy segun el reloj de El Salvador.
  const [today] = useState(() => svClock(Date.now()).day);
  const { live, channels, liveActive } = useMediaState(false);
  const info = toPublicLive(live, channels, liveActive);
  // showInSchedule apagado = culto fuera de horario: no se mezcla con los servicios de la semana.
  const show =
    live.showInSchedule !== false && today === dayOfWeek && info.isLive && !!info.openUrl;
  return { show, url: info.openUrl };
}

// Mensaje de estado del culto ("Faltan 2 dias", "Culto finalizado"...).
// Se oculta cuando hay transmision en vivo, para dejar solo el boton.
export function ServiceMessage({
  message,
  dayOfWeek,
}: {
  message: string;
  dayOfWeek: number;
}) {
  const { show } = useLiveToday(dayOfWeek);
  return show ? null : <>{message}</>;
}

// Estado del servicio de hoy: mientras hay transmision en vivo solo se ve el boton
// (sin "Culto finalizado" ni "Faltan..."); si no, se ve el mensaje de siempre.
export function ServiceLiveStatus({
  message,
  dayOfWeek,
}: {
  message: string;
  dayOfWeek: number;
}) {
  const { show, url } = useLiveToday(dayOfWeek);
  return (
    <>
      {show ? null : message}
      <LiveButton show={show} url={url} />
    </>
  );
}

// Boton de transmision: aparece solo cuando hay transmision activa en el culto de hoy.
export function LiveServiceButton({ dayOfWeek }: { dayOfWeek: number }) {
  const { show, url } = useLiveToday(dayOfWeek);
  return <LiveButton show={show} url={url} />;
}

function LiveButton({ show, url }: { show: boolean; url: string }) {
  const t = useContentT("app.index.servicios");
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="live-service"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
          className="px-6 pb-6 text-center"
        >
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#E11D2E] px-6 py-3 text-xs font-bold uppercase tracking-[2px] text-white transition-colors hover:bg-black"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
            </span>
            <Tx t={t} k="estado.verTransmision" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
