// Contenido editable de cada pagina. Se guarda en Firestore:
//   content/{pageId}        -> PageDoc (textos, enlaces, fotos y orden de secciones)
//   contentImages/{imageId} -> ContentImage (la foto ya comprimida)
//   library/{id}            -> item de la biblioteca multimedia (foto o video)

export type BlockBg = "light" | "gray" | "dark";

export interface TextBlock {
  type: "text";
  title: string;
  body: string;
  align: "left" | "center";
  bg: BlockBg;
}
export interface TextImageBlock {
  type: "textImage";
  title: string;
  body: string;
  image: string; // ruta del sitio o id de foto de la biblioteca ("" = sin foto)
  side: "left" | "right";
  bg: BlockBg;
}
export interface GalleryBlock {
  type: "gallery";
  title: string;
  images: string[];
  bg: BlockBg;
}
export interface VideoBlock {
  type: "video";
  title: string;
  url: string; // enlace de YouTube/Facebook o archivo de video subido
  bg: BlockBg;
}
export interface CtaBlock {
  type: "cta";
  title: string;
  body: string;
  buttonText: string;
  buttonUrl: string;
  bg: BlockBg;
}
export interface SpacerBlock {
  type: "spacer";
  height: number; // px
}
export type Block =
  | TextBlock
  | TextImageBlock
  | GalleryBlock
  | VideoBlock
  | CtaBlock
  | SpacerBlock;

export type BlockType = Block["type"];

// Una seccion de la pagina: una de las que ya trae el sitio ("builtin") o una
// agregada desde el editor ("custom").
export type LayoutItem =
  | { id: string; kind: "builtin"; key: string; hidden?: boolean }
  | { id: string; kind: "custom"; block: Block };

export interface PageDoc {
  // Texto personalizado. La clave es la clave completa de messages/es.json
  // (p. ej. "app.explopage.hero.titulo"). Si falta, se usa el texto original.
  texts: Record<string, string>;
  // Foto personalizada de un espacio fijo: slot -> id de contentImages.
  images: Record<string, string>;
  // Galeria personalizada: slot -> lista ordenada. Cada elemento es una ruta
  // del sitio ("/assets/...") o el id de una foto de la biblioteca.
  galleries: Record<string, string[]>;
  // Enlaces personalizados: slot -> URL (puede ser "" para quitar el enlace).
  links: Record<string, string>;
  // Orden y contenido de las secciones. Si falta, se usa el orden original.
  layout?: LayoutItem[];
  updatedAt: number;
  updatedBy: string;
}

export interface ContentImage {
  src: string; // data URL (JPEG o WebP) ya comprimida
  createdAt: number;
  createdBy: string;
}

export const emptyPageDoc = (): PageDoc => ({
  texts: {},
  images: {},
  galleries: {},
  links: {},
  updatedAt: 0,
  updatedBy: "",
});

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.slice(0, max) : "";
// Solo enlaces https/http o rutas internas del sitio (nunca javascript:, data:, //otro-sitio).
const safeUrl = (v: unknown, max: number) => {
  const u = str(v, max).trim();
  return /^(https?:\/\/|\/(?![\/\\]))/i.test(u) ? u : "";
};
const bg = (v: unknown): BlockBg =>
  v === "gray" || v === "dark" ? v : "light";

export function normalizeBlock(raw: unknown): Block | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  switch (r.type) {
    case "text":
      return {
        type: "text",
        title: str(r.title, 1500),
        body: str(r.body, 12000),
        align: r.align === "center" ? "center" : "left",
        bg: bg(r.bg),
      };
    case "textImage":
      return {
        type: "textImage",
        title: str(r.title, 1500),
        body: str(r.body, 12000),
        image: str(r.image, 300),
        side: r.side === "left" ? "left" : "right",
        bg: bg(r.bg),
      };
    case "gallery":
      return {
        type: "gallery",
        title: str(r.title, 1500),
        images: Array.isArray(r.images)
          ? r.images.filter((x): x is string => typeof x === "string").slice(0, 40)
          : [],
        bg: bg(r.bg),
      };
    case "video":
      return { type: "video", title: str(r.title, 1500), url: safeUrl(r.url, 1000), bg: bg(r.bg) };
    case "cta":
      return {
        type: "cta",
        title: str(r.title, 1500),
        body: str(r.body, 6000),
        buttonText: str(r.buttonText, 80),
        buttonUrl: safeUrl(r.buttonUrl, 500),
        bg: bg(r.bg),
      };
    case "spacer":
      return {
        type: "spacer",
        height: typeof r.height === "number" ? Math.min(400, Math.max(8, r.height)) : 48,
      };
    default:
      return null;
  }
}

export function normalizeLayout(raw: unknown): LayoutItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const out: LayoutItem[] = [];
  for (const it of raw.slice(0, 80)) {
    const r = (it ?? {}) as Record<string, unknown>;
    const id = str(r.id, 60);
    if (!id) continue;
    if (r.kind === "builtin" && typeof r.key === "string") {
      out.push({ id, kind: "builtin", key: r.key, hidden: r.hidden === true });
    } else if (r.kind === "custom") {
      const block = normalizeBlock(r.block);
      if (block) out.push({ id, kind: "custom", block });
    }
  }
  return out;
}

export function normalizePageDoc(raw: unknown): PageDoc {
  const r = (raw ?? {}) as Partial<PageDoc>;
  const obj = <T,>(v: unknown): Record<string, T> =>
    v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, T>) : {};
  return {
    texts: obj<string>(r.texts),
    images: obj<string>(r.images),
    galleries: obj<string[]>(r.galleries),
    links: obj<string>(r.links),
    layout: normalizeLayout(r.layout),
    updatedAt: typeof r.updatedAt === "number" ? r.updatedAt : 0,
    updatedBy: typeof r.updatedBy === "string" ? r.updatedBy : "",
  };
}

// Las fotos propias del sitio empiezan con "/" (o son una URL completa).
// Las fotos recien elegidas pueden ser data URL. Todo lo demas es el id de
// una foto guardada en contentImages.
export const isStaticSrc = (v: string) =>
  v.startsWith("/") || /^https?:\/\//.test(v) || v.startsWith("data:image/");
