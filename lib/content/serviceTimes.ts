// Horario de los servicios y calculo del conteo.
//
// Las horas de inicio y fin se guardan como texto "HH:MM" (24 h) dentro de los
// textos editables de la pagina de Inicio:
//   app.index.servicios.horario.<dia>.inicio
//   app.index.servicios.horario.<dia>.fin
// Los valores originales estan en messages/es.json. Todo se calcula con la
// hora de El Salvador (UTC-6, sin horario de verano), sin importar donde este
// quien visita el sitio.

export const SV_OFFSET_MIN = 6 * 60;
const DAY_MIN = 24 * 60;

// Clave de cada dia, en el orden de Date.getDay() (0 = domingo).
export const DAY_KEYS = [
  "domingo",
  "lunes",
  "martes",
  "miercoles",
  "jueves",
  "viernes",
  "sabado",
] as const;
export type DayKey = (typeof DAY_KEYS)[number];

// Dia de la semana (0-6) y minuto del dia (0-1439) segun el reloj de El Salvador.
export function svClock(nowMs: number): { day: number; minute: number } {
  const d = new Date(nowMs - SV_OFFSET_MIN * 60_000);
  return { day: d.getUTCDay(), minute: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

// "18:30" -> 1110. Devuelve null si el texto no es una hora valida.
export function parseHM(value: string | undefined | null): number | null {
  const m = /^\s*([01]?\d|2[0-3]):([0-5]\d)\s*$/.exec(value ?? "");
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// Si alguna hora no es valida, o el fin no es despues del inicio, se usan
// valores seguros para que el conteo nunca se rompa.
export function resolveRange(
  startText: string | undefined | null,
  endText: string | undefined | null,
): { start: number; end: number; valid: boolean } {
  const s = parseHM(startText);
  const e = parseHM(endText);
  const start = s ?? 18 * 60;
  if (s !== null && e !== null && e > s) return { start, end: e, valid: true };
  return { start, end: Math.min(start + 120, DAY_MIN), valid: false };
}

// 1110 -> "6:30 PM"
export function formatClock(minute: number): string {
  const h = Math.floor(minute / 60) % 24;
  const m = minute % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export type ServiceState =
  | { kind: "upcoming"; minutes: number } // minutos que faltan para el inicio
  | { kind: "live" }
  | { kind: "finished" };

export function serviceState(
  nowMs: number,
  dayOfWeek: number,
  start: number,
  end: number,
): ServiceState {
  const { day, minute } = svClock(nowMs);
  if (day === dayOfWeek) {
    if (minute < start) return { kind: "upcoming", minutes: start - minute };
    if (minute < end) return { kind: "live" };
    return { kind: "finished" };
  }
  const daysAhead = (dayOfWeek - day + 7) % 7; // 1 a 6
  return { kind: "upcoming", minutes: daysAhead * DAY_MIN + start - minute };
}

// Separa los minutos restantes en dias, horas y minutos.
export function splitRemaining(totalMinutes: number) {
  const m = Math.max(0, Math.round(totalMinutes));
  return {
    days: Math.floor(m / DAY_MIN),
    hours: Math.floor((m % DAY_MIN) / 60),
    minutes: m % 60,
  };
}
