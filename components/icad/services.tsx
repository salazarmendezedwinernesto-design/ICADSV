"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";
import { ClockIcon } from "lucide-react";
import { ServiceLiveStatus } from "@/components/icad/liveServiceButton";
import { Tx } from "@/components/site-editor/Tx";
import { TimeRangeEditor } from "@/components/site-editor/TimeField";
import { useContentT, useSiteImage, type ContentT } from "@/lib/content/hooks";
import {
  DAY_KEYS,
  formatClock,
  resolveRange,
  serviceState,
  splitRemaining,
  svClock,
} from "@/lib/content/serviceTimes";

// Clave de cada dia en los textos (app.index.servicios.*) y en las fotos.
// El orden es el de Date.getDay(): 0 = domingo.
const TAB_ORDER = [1, 2, 3, 4, 5, 6, 0]; // la semana empieza el lunes
const TAB_VALUE = DAY_KEYS; // valor interno de cada pestaña

function ServicePhoto({ dayOfWeek, fallback }: { dayOfWeek: number; fallback: string }) {
  const src = useSiteImage("home", `servicios.${DAY_KEYS[dayOfWeek]}`, fallback);
  return (
    <Image
      src={src}
      alt="Event cover"
      width={400}
      height={400}
      className="relative z-20 aspect-video w-full object-cover brightness-60 grayscale dark:brightness-40"
    />
  );
}

interface Services {
  id: number;
  image: string;
  dayOfWeek: number; // 0 (Domingo) a 6 (Sábado)
}

// La hora de inicio y fin de cada servicio ya no esta aqui: se edita desde el
// sitio (ver messages/es.json > app.index.servicios.horario).
const servicesData: Services[] = [
  { id: 1, image: "/assets/cuervos3.jpg", dayOfWeek: 1 },
  { id: 2, image: "/assets/cmf1.jpg", dayOfWeek: 2 },
  { id: 3, image: "/assets/Oracion.jpg", dayOfWeek: 3 },
  { id: 4, image: "/assets/Fraternidad_1.jpg", dayOfWeek: 4 },
  { id: 5, image: "/assets/Biblia_1.jpg", dayOfWeek: 5 },
  { id: 6, image: "/assets/jovenes_2.jpg", dayOfWeek: 6 },
  { id: 7, image: "/assets/Culto_General_1.jpg", dayOfWeek: 0 },
];

// Reloj que se actualiza solo. Empieza en null para que el servidor y el
// navegador pinten lo mismo, y el conteo aparece justo al cargar.
function useNow(everyMs = 30_000) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(Date.now()), 0);
    const id = setInterval(() => setNow(Date.now()), everyMs);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [everyMs]);
  return now;
}

// Texto del conteo ("Faltan 2 días y 3 horas", "Culto finalizado"...). Las
// frases salen de app.index.servicios.estado y se pueden editar desde el panel.
function statusDisplay(
  t: ContentT,
  now: number | null,
  dayOfWeek: number,
  start: number,
  end: number,
): { message: string; style: string } {
  if (now === null) return { message: "", style: "" };
  const state = serviceState(now, dayOfWeek, start, end);

  if (state.kind === "live") {
    return {
      message: t("estado.transmitiendoEnVivo"),
      style: "text-red-700 font-bold animate-pulse",
    };
  }
  if (state.kind === "finished") {
    return { message: t("estado.cultoFinalizado"), style: "text-red-800" };
  }

  const { days, hours, minutes } = splitRemaining(state.minutes);
  let message: string;
  if (days > 0 && hours > 0) {
    message = t(
      `estado.faltan${days === 1 ? "Dia" : "Dias"}Y${hours === 1 ? "Hora" : "Horas"}`,
      { days, hours },
    );
  } else if (days > 0) {
    message = t(`estado.faltan${days === 1 ? "Dia" : "Dias"}`, { days });
  } else if (hours > 0) {
    message = t(`estado.falta${hours === 1 ? "Hora" : "Horas"}`, { hours });
  } else if (minutes > 0) {
    message = t(`estado.falta${minutes === 1 ? "Minuto" : "Minutos"}`, { minutes });
  } else {
    message = t("estado.ahora");
  }
  return { message, style: "text-primary font-semibold" };
}

export default function Services() {
  const t = useContentT("app.index.servicios");
  const now = useNow();

  // Se inicializa con el día actual (hora de El Salvador) para que el
  // componente tenga un valor consistente desde el primer render.
  const [todayDay] = useState(() => TAB_VALUE[svClock(Date.now()).day]);

  return (
    <div className="relative max-w-6xl py-8 sm:py-12 md:py-16 px-4 sm:px-5 md:px-6 mx-auto">
      <div className="flex justify-center items-center flex-col mb-8 md:mb-12">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-4 text-center">
          <Tx t={t} k="titulo" />
        </h1>
        <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-6 text-center max-w-2xl">
          <Tx t={t} k="subtitulo" />
        </p>
      </div>

      <div className="w-full">
        <Tabs
          key={todayDay}
          defaultValue={todayDay}
          className="w-full flex flex-col items-center justify-center"
        >
          <TabsList className="bg-transparent flex flex-wrap gap-2 w-full mb-10">
            {TAB_ORDER.map((d) => (
              <TabsTrigger
                key={TAB_VALUE[d]}
                value={TAB_VALUE[d]}
                className="border border-gray rounded-md transition-transform duration-200 hover:scale-110"
              >
                {t(`dias.${DAY_KEYS[d]}`)}
              </TabsTrigger>
            ))}
          </TabsList>
          {servicesData.map((service) => {
            const dayKey = DAY_KEYS[service.dayOfWeek];
            const range = resolveRange(
              t(`horario.${dayKey}.inicio`),
              t(`horario.${dayKey}.fin`),
            );
            const { message, style } = statusDisplay(
              t,
              now,
              service.dayOfWeek,
              range.start,
              range.end,
            );

            return (
              <TabsContent key={service.id} value={dayKey} className="w-fit">
                <Card className="box-shadow-lg">
                  <ServicePhoto dayOfWeek={service.dayOfWeek} fallback={service.image} />
                  <CardHeader>
                    <CardTitle className="text-xl font-bold text-center">
                      <Tx t={t} k={`dias.${dayKey}`} />
                    </CardTitle>
                    <CardDescription className="text-center">
                      <div className="mb-2">
                        <Tx t={t} k={`eventos.${dayKey}`} />
                      </div>
                      <div>
                        <ClockIcon className="inline-block mr-1" />
                        <span>
                          {formatClock(range.start)} – {formatClock(range.end)}
                        </span>
                      </div>
                      <TimeRangeEditor t={t} dayKey={dayKey} startOk={range.valid} />
                    </CardDescription>
                  </CardHeader>
                  <CardContent className={`text-center text-sm ${style}`}>
                    <ServiceLiveStatus message={message} dayOfWeek={service.dayOfWeek} />
                  </CardContent>
                </Card>
              </TabsContent>
            );
          })}
        </Tabs>
      </div>
    </div>
  );
}
