// Horario de cultos (misma informacion que la seccion "Servicios" del inicio).
// El Salvador usa UTC-6 todo el año (sin horario de verano), asi que el
// calculo es exacto sin depender de la zona horaria del servidor.

export const SV_OFFSET_HOURS = 6;

export type ServiceKey =
  | "domingo"
  | "lunes"
  | "martes"
  | "miercoles"
  | "jueves"
  | "viernes"
  | "sabado";

export interface ServiceSlot {
  key: ServiceKey;
  day: number; // 0 = domingo
  hour: number; // hora local de El Salvador, formato 24 h
}

export const SERVICES: ServiceSlot[] = [
  { key: "domingo", day: 0, hour: 9 },
  { key: "lunes", day: 1, hour: 18 },
  { key: "martes", day: 2, hour: 18 },
  { key: "miercoles", day: 3, hour: 18 },
  { key: "jueves", day: 4, hour: 18 },
  { key: "viernes", day: 5, hour: 18 },
  { key: "sabado", day: 6, hour: 18 },
];

// Ventana en la que se considera "dia de culto" para consultar YouTube.
export const WINDOW_BEFORE_HOURS = 1;
export const WINDOW_AFTER_HOURS = 4;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// Reloj de El Salvador expresado como fecha UTC "desplazada".
const sv = (ms: number) => new Date(ms - SV_OFFSET_HOURS * HOUR);

function startOfSvDay(ms: number): number {
  const d = sv(ms);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) +
    SV_OFFSET_HOURS * HOUR;
}

export function isServiceWindow(ms: number): boolean {
  const day = sv(ms).getUTCDay();
  const midnight = startOfSvDay(ms);
  return SERVICES.some((s) => {
    if (s.day !== day) return false;
    const start = midnight + s.hour * HOUR;
    return (
      ms >= start - WINDOW_BEFORE_HOURS * HOUR &&
      ms <= start + WINDOW_AFTER_HOURS * HOUR
    );
  });
}

export function getNextService(ms: number): { slot: ServiceSlot; startsAt: number } {
  const midnight = startOfSvDay(ms);
  let best: { slot: ServiceSlot; startsAt: number } | null = null;
  for (let offset = 0; offset <= 7; offset++) {
    const dayStart = midnight + offset * DAY;
    const day = sv(dayStart + 12 * HOUR).getUTCDay();
    for (const slot of SERVICES) {
      if (slot.day !== day) continue;
      const startsAt = dayStart + slot.hour * HOUR;
      if (startsAt > ms && (!best || startsAt < best.startsAt)) {
        best = { slot, startsAt };
      }
    }
  }
  // Nunca deberia ser null (hay cultos todos los dias).
  return best ?? { slot: SERVICES[0], startsAt: ms + DAY };
}
