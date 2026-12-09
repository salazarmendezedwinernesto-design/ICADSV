"use client";

import { useEditState } from "@/lib/content/editState";
import type { ContentT } from "@/lib/content/hooks";
import { parseHM } from "@/lib/content/serviceTimes";
import { useEditApi } from "./editContext";

// Selector de hora que solo ve quien esta editando. Guarda "HH:MM" (24 h) como
// un texto mas de la pagina; si se deja igual al original, se quita el cambio.
function TimeInput({ t, k, label }: { t: ContentT; k: string; label: string }) {
  const api = useEditApi();
  const pageId = t.pageId;
  if (!api || !pageId) return null;

  const fullKey = `${t.ns}.${k}`;
  const original = t.original(k);
  const value = t.raw(k) ?? original;

  return (
    <label className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
      {label}
      <input
        type="time"
        value={parseHM(value) === null ? "" : value.padStart(5, "0")}
        onChange={(e) => {
          const v = e.target.value; // "HH:MM" o "" si lo borran
          api.update(pageId, (d) => {
            const texts = { ...d.texts };
            if (v === "" || v === original) delete texts[fullKey];
            else texts[fullKey] = v;
            return { ...d, texts };
          });
        }}
        className="rounded-md border border-border bg-background px-2 py-1 text-sm text-foreground"
      />
    </label>
  );
}

// Hora de inicio y de fin de un servicio. Para los visitantes no muestra nada.
export function TimeRangeEditor({
  t,
  dayKey,
  startOk = true,
}: {
  t: ContentT;
  dayKey: string;
  startOk?: boolean;
}) {
  const edit = useEditState();
  const api = useEditApi();
  const pageId = t.pageId;
  if (!api || !pageId || !edit.active || !edit.allowed.has(pageId)) return null;

  return (
    <div
      data-icad-ui
      className="mt-3 flex flex-col items-center gap-2 rounded-lg border border-dashed border-border p-3"
    >
      <div className="flex flex-wrap items-center justify-center gap-4">
        <TimeInput t={t} k={`horario.${dayKey}.inicio`} label="Inicia" />
        <TimeInput t={t} k={`horario.${dayKey}.fin`} label="Termina" />
      </div>
      <p className="text-[11px] text-muted-foreground">
        Hora de El Salvador. El conteo y el estado «en vivo» se calculan con estas horas.
      </p>
      {!startOk && (
        <p className="text-[11px] font-semibold text-red-600">
          La hora de fin debe ser después de la de inicio. Mientras tanto se usan 2 horas de duración.
        </p>
      )}
    </div>
  );
}
