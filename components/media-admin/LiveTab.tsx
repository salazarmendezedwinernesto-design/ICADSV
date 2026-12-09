"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Power, Radio } from "lucide-react";
import type { LiveConfig, Platform } from "@/lib/media/types";
import { saveLive } from "@/lib/media/admin-api";
import { useMedia } from "@/components/media/MediaDataProvider";
import { isFacebookVideoUrl, normalizeHttpUrl, parseYouTubeId } from "@/lib/media/video";
import { Button, Card, Field, Segmented, Switch, TextInput } from "./ui";
import { useSave } from "./useSave";

export default function LiveTab() {
  const { live: remote, liveActive } = useMedia();
  const [form, setForm] = useState<LiveConfig>(remote);
  const { run, busy: saving } = useSave();

  // Cuando llegan datos nuevos de Firestore, el formulario se actualiza.
  const [synced, setSynced] = useState(remote);
  if (synced !== remote) {
    setSynced(remote);
    setForm(remote);
  }

  const set = <K extends keyof LiveConfig>(k: K, v: LiveConfig[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const ytWarn =
    form.youtubeUrl && !parseYouTubeId(form.youtubeUrl)
      ? "No parece un enlace de video de YouTube. Pega el enlace de la transmisión (youtube.com/watch?v=... o youtu.be/...)."
      : "";
  const fbWarn =
    form.facebookUrl && !isFacebookVideoUrl(form.facebookUrl)
      ? "Este enlace no es de un video. En la página se mostrará un botón para abrir Facebook en lugar del reproductor."
      : "";
  const urlBad = (u: string) => !!u && !normalizeHttpUrl(u);

  async function toggleLive() {
    const next = { ...form, isLive: !liveActive };
    setForm(next);
    await run(
      () => saveLive(next, remote),
      next.isLive ? "Transmisión en vivo activada" : "Transmisión finalizada",
    );
  }

  // Se guarda al instante para que el cambio se note aunque ya estes transmitiendo.
  async function toggleSchedule(value: boolean) {
    const next = { ...form, showInSchedule: value };
    setForm(next);
    await run(
      () => saveLive(next, remote),
      value ? "Se mostrará en los horarios de la semana" : "No se mostrará en los horarios de la semana",
    );
  }

  const live = liveActive;

  return (
    <div className="space-y-6">
      {/* Estado actual */}
      <motion.div
        layout
        className={`relative overflow-hidden rounded-2xl border p-6 sm:p-8 ${
          live ? "border-[#E11D2E]/50 bg-[#1a0508]" : "border-white/10 bg-[#111]"
        }`}
      >
        <AnimatePresence>
          {live && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[#E11D2E]/25 blur-[90px]"
            />
          )}
        </AnimatePresence>

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative flex h-16 w-16 items-center justify-center">
              {live && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#E11D2E]/40" />
              )}
              <span
                className={`relative flex h-16 w-16 items-center justify-center rounded-full transition-colors duration-500 ${
                  live ? "bg-[#E11D2E]" : "bg-white/10"
                }`}
              >
                <Radio className="h-7 w-7 text-white" />
              </span>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[3px] text-white/50">
                Estado actual
              </p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={live ? "on" : "off"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="mt-1 text-2xl font-extrabold text-white"
                >
                  {live ? "Transmitiendo en vivo" : "Sin transmisión"}
                </motion.p>
              </AnimatePresence>
              <p className="mt-1 text-sm text-white/50">
                {live
                  ? "El botón En vivo ya aparece en el inicio y el reproductor en Media."
                  : "Activa la transmisión cuando comiences el culto."}
              </p>
            </div>
          </div>

          <Button
            onClick={toggleLive}
            loading={saving}
            variant={live ? "ghost" : "primary"}
            className="shrink-0 px-8 py-4"
          >
            <Power className="h-4 w-4" />
            {live ? "Finalizar transmisión" : "Iniciar transmisión"}
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <Card
          title="Datos de la transmisión"
          description="Pega los enlaces de la transmisión actual. Puedes usar solo YouTube, solo Facebook o ambos."
        >
          <div className="space-y-5">
            <Field label="Título del culto" hint="Opcional. Ejemplo: Culto general de domingo.">
              <TextInput
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                maxLength={120}
                placeholder="Culto general"
              />
            </Field>

            <Field
              label="Enlace de YouTube"
              warning={urlBad(form.youtubeUrl) ? "El enlace no es válido." : ytWarn}
            >
              <TextInput
                value={form.youtubeUrl}
                onChange={(e) => set("youtubeUrl", e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                inputMode="url"
              />
            </Field>

            <Field
              label="Enlace de Facebook"
              warning={urlBad(form.facebookUrl) ? "El enlace no es válido." : fbWarn}
            >
              <TextInput
                value={form.facebookUrl}
                onChange={(e) => set("facebookUrl", e.target.value)}
                placeholder="https://www.facebook.com/.../videos/..."
                inputMode="url"
              />
            </Field>

            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60">
                Plataforma principal
              </span>
              <Segmented<Platform>
                id="primary"
                value={form.primary}
                onChange={(v) => set("primary", v)}
                options={[
                  { value: "youtube", label: "YouTube" },
                  { value: "facebook", label: "Facebook" },
                ]}
              />
              <p className="mt-2 text-xs text-white/35">
                Se muestra primero en la página de Media y es a donde lleva el botón En vivo del inicio.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <Button onClick={() => run(() => saveLive(form, remote))} loading={saving}>
                Guardar cambios
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <Card
            title="Horarios de la semana"
            description="Inicio → Servicios. Elige si esta transmisión se muestra junto al servicio del día."
          >
            <Switch
              checked={form.showInSchedule}
              onChange={toggleSchedule}
              label="Mostrar en los horarios de la semana"
              description={
                form.showInSchedule
                  ? "Activado: el botón “Ver transmisión en vivo” aparece en el servicio de hoy y se ocultan los mensajes “Culto finalizado” y “Faltan…”."
                  : "Apagado: úsalo cuando el culto es fuera de horario. No aparece en los servicios de la semana, que siguen mostrando su horario normal. La transmisión sigue visible en la página de Media."
              }
            />
          </Card>

          <Card
            title="Cómo funciona"
            description="Los cambios se publican al instante, sin volver a subir la página."
          >
            <ul className="space-y-3 text-sm leading-relaxed text-white/60">
              <li>Pega el enlace del video en vivo de YouTube o Facebook y toca Iniciar transmisión.</li>
              <li>El botón rojo aparece en el inicio y el reproductor en Media.</li>
              <li>Si olvidas finalizar, la transmisión se apaga sola a las 10 horas.</li>
            </ul>
          </Card>

          <Card title="Accesos rápidos">
            <div className="flex flex-col gap-3">
              <a
                href="/media/"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-sm text-white transition-colors hover:border-[#E11D2E] hover:bg-[#E11D2E]/10"
              >
                Ver página de Media <ExternalLink className="h-4 w-4" />
              </a>
              <a
                href="/"
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center justify-between rounded-lg border border-white/10 px-4 py-3 text-sm text-white transition-colors hover:border-[#E11D2E] hover:bg-[#E11D2E]/10"
              >
                Ver página principal <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
