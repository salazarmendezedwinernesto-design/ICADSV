// Orden de las secciones de una pagina: las que trae el sitio + las que se
// agregan desde el editor.

import type { Block, BlockType, LayoutItem } from "./types";

export interface BuiltinInfo {
  key: string;
}

export const newId = () =>
  `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

// Une el orden guardado con las secciones que existen hoy en el codigo.
export function resolveLayout(
  stored: LayoutItem[] | undefined,
  builtins: BuiltinInfo[],
): LayoutItem[] {
  const keys = new Set(builtins.map((b) => b.key));
  const defaults: LayoutItem[] = builtins.map((b) => ({
    id: `b:${b.key}`,
    kind: "builtin",
    key: b.key,
  }));
  if (!stored) return defaults;

  const seen = new Set<string>();
  const out: LayoutItem[] = [];
  for (const it of stored) {
    if (it.kind === "builtin") {
      if (!keys.has(it.key) || seen.has(it.key)) continue;
      seen.add(it.key);
    }
    out.push(it);
  }
  for (const d of defaults) {
    if (d.kind === "builtin" && !seen.has(d.key)) out.push(d);
  }
  return out;
}

export function moveItem(items: LayoutItem[], id: string, delta: -1 | 1): LayoutItem[] {
  const i = items.findIndex((x) => x.id === id);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= items.length) return items;
  const next = [...items];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function insertBlock(items: LayoutItem[], index: number, block: Block): LayoutItem[] {
  const next = [...items];
  next.splice(Math.max(0, Math.min(index, items.length)), 0, {
    id: newId(),
    kind: "custom",
    block,
  });
  return next;
}

export const BLOCK_LABEL: Record<BlockType, string> = {
  text: "Texto",
  textImage: "Texto con foto",
  gallery: "Galería de fotos",
  video: "Video",
  cta: "Llamada a la acción (botón)",
  spacer: "Espacio en blanco",
};

export const BLOCK_HELP: Record<BlockType, string> = {
  text: "Un título y un párrafo.",
  textImage: "Foto a un lado y texto al otro.",
  gallery: "Varias fotos en una cuadrícula.",
  video: "Un video de YouTube, Facebook o subido por ti.",
  cta: "Un mensaje con un botón que lleva a un enlace.",
  spacer: "Separa dos secciones.",
};

export function newBlock(type: BlockType): Block {
  switch (type) {
    case "text":
      return {
        type,
        title: "Título de la sección",
        body: "Escribe aquí tu texto. Haz clic para editarlo.",
        align: "left",
        bg: "light",
      };
    case "textImage":
      return {
        type,
        title: "Título de la sección",
        body: "Escribe aquí tu texto. Haz clic para editarlo.",
        image: "",
        side: "right",
        bg: "light",
      };
    case "gallery":
      return { type, title: "Galería", images: [], bg: "light" };
    case "video":
      return { type, title: "Video", url: "", bg: "light" };
    case "cta":
      return {
        type,
        title: "¡Te esperamos!",
        body: "Escribe aquí una invitación corta.",
        buttonText: "Más información",
        buttonUrl: "",
        bg: "dark",
      };
    case "spacer":
      return { type, height: 48 };
  }
}
