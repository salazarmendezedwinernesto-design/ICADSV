// Convierte messages/es.json en la lista de campos de texto que el panel
// muestra para cada pagina, agrupados por seccion.

import { isHiddenText, type PageDef } from "./registry";

export interface TextField {
  key: string; // clave completa, p. ej. "app.explopage.hero.titulo"
  section: string;
  label: string;
  original: string;
  isAlt: boolean;
}

const WORDS: Record<string, string> = {
  titulo: "Título",
  tituloResaltado: "Título (parte resaltada)",
  tituloMapa: "Título del mapa",
  subtitulo: "Subtítulo",
  sub: "Subtítulo",
  kicker: "Texto pequeño superior",
  parrafo: "Párrafo",
  descripcion: "Descripción",
  nombre: "Nombre",
  edad: "Edad",
  texto: "Texto",
  cita: "Cita",
  citaReferencia: "Referencia de la cita",
  notaFinal: "Nota final",
  bienvenidos: "Texto de bienvenida",
  bienvenidas: "Texto de bienvenida",
  saberMas: "Botón «Saber más»",
  btnVerMas: "Botón «Ver más»",
  btnVisitanos: "Botón «Visítanos»",
  btnConocerPrograma: "Botón «Conocer programa»",
  btnConocerMas: "Botón «Conocer más»",
  btnWhatsapp: "Botón de WhatsApp",
  btnInsta: "Botón de Instagram",
  btnUbicacion: "Botón de ubicación",
  fotoCaption: "Pie de foto",
  fotoAlt: "Descripción de la foto",
  logoAlt: "Descripción del logo",
  alt: "Descripción de la foto",
  anio: "Año",
  horario: "Horario",
  enVivo: "Texto «En vivo»",
  lunes: "Lunes",
  martes: "Martes",
  miercoles: "Miércoles",
  jueves: "Jueves",
  viernes: "Viernes",
  sabado: "Sábado",
  domingo: "Domingo",
  inicio: "Hora de inicio (formato 24 h, ejemplo 18:00)",
  fin: "Hora de fin (formato 24 h, ejemplo 20:00)",
  ahora: "Mensaje cuando empieza el culto",
  faltaHora: "Falta 1 hora (usa {hours})",
  faltaHoras: "Faltan varias horas (usa {hours})",
  faltaMinuto: "Falta 1 minuto (usa {minutes})",
  faltanMinutos: "Faltan varios minutos (usa {minutes})",
  faltanDia: "Falta 1 día (usa {days})",
  faltanDias: "Faltan varios días (usa {days})",
  faltanDiaYHora: "Falta 1 día y 1 hora (usa {days} y {hours})",
  faltanDiaYHoras: "Falta 1 día y varias horas (usa {days} y {hours})",
  faltanDiasYHora: "Faltan varios días y 1 hora (usa {days} y {hours})",
  faltanDiasYHoras: "Faltan varios días y varias horas (usa {days} y {hours})",
  transmitiendoEnVivo: "Mensaje durante el culto",
  cultoFinalizado: "Mensaje cuando terminó el culto",
  verTransmision: "Botón «Ver transmisión en vivo»",
  tocaFoto: "Indicación bajo la galería",
  cerrar: "Etiqueta del botón Cerrar",
  anterior: "Etiqueta del botón Anterior",
  siguiente: "Etiqueta del botón Siguiente",
  direccion: "Dirección",
  correo: "Correo",
  telefono: "Teléfono",
  facebook: "Facebook",
  instagram: "Instagram",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
  desarrolladoPor: "Texto «Desarrollado por»",
  desarrollador: "Nombre del desarrollador",
  derechosReservados: "Derechos reservados (usa {year} para el año)",
  todosLosDerechosReservados: "Derechos reservados (segunda línea)",
};

// Segmentos que solo agrupan y no aportan al nombre del campo.
const CONTAINERS = new Set([
  "items", "lista", "grupos", "puntos", "hitos", "eventos", "fotos",
  "categorias", "plataformas",
]);

function humanize(seg: string): string {
  if (WORDS[seg]) return WORDS[seg];
  const p = seg.match(/^parrafo(\d+)$/);
  if (p) return `Párrafo ${p[1]}`;
  const spaced = seg
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d+)$/, "$1 $2")
    .toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function humanizeSection(page: PageDef, section: string): string {
  return page.sectionLabels[section] ?? humanize(section);
}

type Json = { [k: string]: Json | string | number | boolean | null | Json[] };

function walk(obj: Json, path: string[], out: [string, string][]) {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "string") out.push([[...path, k].join("."), v]);
    else if (v && typeof v === "object" && !Array.isArray(v))
      walk(v as Json, [...path, k], out);
  }
}

export function buildTextFields(page: PageDef, messages: Json): TextField[] {
  const flat: [string, string][] = [];
  walk(messages, [], flat);

  const fields: TextField[] = [];
  for (const [key, original] of flat) {
    const prefix = page.prefixes.find((p) => key.startsWith(p + "."));
    if (!prefix || isHiddenText(page, key)) continue;

    const rest = key.slice(prefix.length + 1).split(".");
    // Paginas con varios prefijos (menu y pie): la seccion es el prefijo.
    const multi = page.prefixes.length > 1;
    const section = multi ? prefix.split(".").pop()! : rest.length > 1 ? rest[0] : "otros";
    const fieldPath = multi ? rest : rest.length > 1 ? rest.slice(1) : rest;

    const last = fieldPath[fieldPath.length - 1];
    const label = fieldPath
      .filter((s, i) => i === fieldPath.length - 1 || !CONTAINERS.has(s))
      .map(humanize)
      .join(" › ");
    fields.push({
      key,
      section,
      label,
      original,
      isAlt: last === "alt" || /Alt$/.test(last),
    });
  }
  return fields;
}
