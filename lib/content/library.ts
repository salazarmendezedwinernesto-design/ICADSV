// Biblioteca multimedia: fotos y videos que las personas con acceso pueden
// subir, usar en cualquier pagina y borrar.
//   Fotos  -> library/{id} (nombre + miniatura) y contentImages/{id} (foto completa)
//   Videos -> library/{id} con un enlace (YouTube/Facebook) o un archivo subido a
//             Firebase Storage (este ultimo necesita Storage activado).

import { getDb, getStorageClient } from "@/lib/firebase/client";
import { compressImage } from "@/lib/media/image";
import {
  isFacebookVideoUrl,
  normalizeHttpUrl,
  parseYouTubeId,
  youtubeThumb,
} from "@/lib/media/video";
import { PAGE_BY_ID, isPageId, type PageId } from "./registry";
import { primeImage } from "./store";
import { normalizePageDoc, type Block } from "./types";

export interface LibraryItem {
  id: string;
  type: "image" | "video";
  name: string;
  thumb: string; // miniatura (data URL o URL); vacia en videos subidos
  url: string; // solo videos
  kind: "image" | "youtube" | "facebook" | "file";
  storagePath: string;
  pageId: string; // seccion desde la que se subio ("" = Multimedia general)
  createdAt: number;
  createdBy: string;
}

export const MAX_VIDEO_MB = 300;

async function fs() {
  const [db, mod] = await Promise.all([getDb(), import("firebase/firestore")]);
  return { db, ...mod };
}

const rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const cleanName = (n: string) =>
  n.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim().slice(0, 80) || "Sin nombre";

function toItem(id: string, d: Record<string, unknown>): LibraryItem {
  const kind = d.kind;
  return {
    id,
    type: d.type === "video" ? "video" : "image",
    name: typeof d.name === "string" ? d.name : "",
    thumb: typeof d.thumb === "string" ? d.thumb : "",
    url: typeof d.url === "string" ? d.url : "",
    kind:
      kind === "youtube" || kind === "facebook" || kind === "file" ? kind : "image",
    storagePath: typeof d.storagePath === "string" ? d.storagePath : "",
    pageId: typeof d.pageId === "string" ? d.pageId : "",
    createdAt: typeof d.createdAt === "number" ? d.createdAt : 0,
    createdBy: typeof d.createdBy === "string" ? d.createdBy : "",
  };
}

export async function listLibrary(): Promise<LibraryItem[]> {
  const { db, collection, getDocs } = await fs();
  const snap = await getDocs(collection(db, "library"));
  return snap.docs
    .map((d) => toItem(d.id, d.data()))
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Sube fotos: se reducen en el navegador y se guardan completas + miniatura.
export async function uploadImages(
  files: File[],
  email: string,
  onProgress?: (done: number, total: number) => void,
  pageId = "",
): Promise<LibraryItem[]> {
  const { db, doc, setDoc } = await fs();
  const out: LibraryItem[] = [];
  let done = 0;
  for (const file of files) {
    // PNG/WebP/GIF pueden tener fondo transparente (logos): se conserva.
    const transparent = file.type !== "image/jpeg";
    const src = await compressImage(file, { transparent });
    const thumb = await compressImage(file, { transparent, maxSide: 360 });
    const id = `lib__${rid()}`;
    const createdAt = Date.now();
    await setDoc(doc(db, "contentImages", id), { src, createdAt, createdBy: email });
    const meta = {
      type: "image",
      name: cleanName(file.name),
      thumb,
      url: "",
      kind: "image",
      storagePath: "",
      pageId,
      createdAt,
      createdBy: email,
    };
    await setDoc(doc(db, "library", id), meta);
    primeImage(id, src);
    out.push(toItem(id, meta));
    onProgress?.(++done, files.length);
  }
  return out;
}

// Agrega un video por enlace (YouTube o un video de Facebook).
export async function addVideoLink(
  rawUrl: string,
  name: string,
  email: string,
  pageId = "",
): Promise<LibraryItem> {
  const url = normalizeHttpUrl(rawUrl);
  if (!url) throw new Error("Escribe un enlace válido (empieza con https://).");
  const yt = parseYouTubeId(url);
  const fb = !yt && isFacebookVideoUrl(url);
  if (!yt && !fb) {
    throw new Error("Solo se aceptan enlaces de YouTube o de un video de Facebook.");
  }
  const { db, doc, setDoc } = await fs();
  const id = `lib__${rid()}`;
  const meta = {
    type: "video",
    name: name.trim().slice(0, 80) || (yt ? "Video de YouTube" : "Video de Facebook"),
    thumb: yt ? youtubeThumb(yt) : "",
    url,
    kind: yt ? "youtube" : "facebook",
    storagePath: "",
    pageId,
    createdAt: Date.now(),
    createdBy: email,
  };
  await setDoc(doc(db, "library", id), meta);
  return toItem(id, meta);
}

// Sube un archivo de video a Firebase Storage (requiere Storage activado).
export async function uploadVideoFile(
  file: File,
  email: string,
  onProgress?: (pct: number) => void,
  pageId = "",
): Promise<LibraryItem> {
  if (!file.type.startsWith("video/")) throw new Error("El archivo no es un video.");
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    throw new Error(`El video pesa demasiado (máximo ${MAX_VIDEO_MB} MB). Súbelo a YouTube y pega el enlace.`);
  }
  const [storage, st] = await Promise.all([getStorageClient(), import("firebase/storage")]);
  const id = `lib__${rid()}`;
  const safe = file.name.replace(/[^\w.-]+/g, "_").slice(-60);
  const storagePath = `videos/${id}-${safe}`;
  const fileRef = st.ref(storage, storagePath);
  try {
    await new Promise<void>((resolve, reject) => {
      const task = st.uploadBytesResumable(fileRef, file, { contentType: file.type });
      task.on(
        "state_changed",
        (s) => onProgress?.(Math.round((s.bytesTransferred / s.totalBytes) * 100)),
        reject,
        () => resolve(),
      );
    });
  } catch (e) {
    const code = (e as { code?: string }).code ?? "";
    if (code.startsWith("storage/")) {
      throw new Error(
        "No se pudo subir el video. Para subir videos propios hay que activar Firebase Storage (plan Blaze) y publicar storage.rules. Mientras tanto, súbelo a YouTube y pega el enlace.",
      );
    }
    throw e;
  }
  const url = await st.getDownloadURL(fileRef);
  const { db, doc, setDoc } = await fs();
  const meta = {
    type: "video",
    name: cleanName(file.name),
    thumb: "",
    url,
    kind: "file",
    storagePath,
    pageId,
    createdAt: Date.now(),
    createdBy: email,
  };
  await setDoc(doc(db, "library", id), meta);
  return toItem(id, meta);
}

// ---------- Uso de los archivos en las paginas ----------

export interface ContentDocRaw {
  id: string;
  data: Record<string, unknown>;
}

export async function loadContentDocs(): Promise<ContentDocRaw[]> {
  const { db, collection, getDocs } = await fs();
  const snap = await getDocs(collection(db, "content"));
  return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }));
}

// Lo que se busca dentro de las paginas: el id de una foto o el enlace de un video.
const needleOf = (item: LibraryItem) => (item.type === "image" ? item.id : item.url);

// Para cada archivo, en que paginas (ids) se esta usando.
export function usageMap(items: LibraryItem[], docs: ContentDocRaw[]): Record<string, string[]> {
  const texts = docs.map((d) => ({ id: d.id, json: JSON.stringify(d.data) }));
  const out: Record<string, string[]> = {};
  for (const item of items) {
    const needle = needleOf(item);
    out[item.id] = needle ? texts.filter((t) => t.json.includes(needle)).map((t) => t.id) : [];
  }
  return out;
}

export const pageLabel = (id: string) => (isPageId(id) ? PAGE_BY_ID[id].label : id);

function rewriteBlock(block: Block, needle: string, next: string | null): Block {
  switch (block.type) {
    case "textImage":
      return block.image === needle ? { ...block, image: next ?? "" } : block;
    case "gallery":
      return block.images.includes(needle)
        ? {
            ...block,
            images: next
              ? block.images.map((x) => (x === needle ? next : x))
              : block.images.filter((x) => x !== needle),
          }
        : block;
    case "video":
      return block.url === needle ? { ...block, url: next ?? "" } : block;
    default:
      return block;
  }
}

// Cambia (next) o quita (null) un archivo en todas las paginas donde se usa.
// Las fotos fijas vuelven a la original y las galerias pierden esa foto.
export async function rewriteReferences(
  item: LibraryItem,
  next: string | null,
  allowed: readonly PageId[],
): Promise<void> {
  const needle = needleOf(item);
  if (!needle) return;
  const { db, doc, updateDoc } = await fs();
  const docs = (await loadContentDocs()).filter((d) => JSON.stringify(d.data).includes(needle));

  const blocked = docs.filter((d) => !(allowed as readonly string[]).includes(d.id));
  if (blocked.length > 0) {
    throw new Error(
      `Se usa en ${blocked.map((d) => pageLabel(d.id)).join(", ")}, y no tienes acceso a esa página. Pídele al pastor o al administrador que lo haga.`,
    );
  }

  for (const d of docs) {
    const page = normalizePageDoc(d.data);
    const images = { ...page.images };
    for (const [k, v] of Object.entries(images)) {
      if (v === needle) {
        if (next) images[k] = next;
        else delete images[k];
      }
    }
    const galleries = { ...page.galleries };
    for (const [k, list] of Object.entries(galleries)) {
      if (!list.includes(needle)) continue;
      const out = next ? list.map((x) => (x === needle ? next : x)) : list.filter((x) => x !== needle);
      if (out.length === 0) delete galleries[k];
      else galleries[k] = out;
    }
    const update: Record<string, unknown> = { images, galleries, updatedAt: Date.now() };
    if (page.layout) {
      update.layout = page.layout.map((it) =>
        it.kind === "custom" ? { ...it, block: rewriteBlock(it.block, needle, next) } : it,
      );
    }
    await updateDoc(doc(db, "content", d.id), update);
  }
}

// Borra el archivo. Si estaba en uso se quita primero de esas paginas.
export async function deleteItem(item: LibraryItem, allowed: readonly PageId[]): Promise<void> {
  await rewriteReferences(item, null, allowed);
  const { db, doc, deleteDoc } = await fs();
  if (item.type === "image") {
    await deleteDoc(doc(db, "contentImages", item.id));
  } else if (item.kind === "file" && item.storagePath) {
    const [storage, st] = await Promise.all([getStorageClient(), import("firebase/storage")]);
    await st.deleteObject(st.ref(storage, item.storagePath)).catch(() => undefined);
  }
  await deleteDoc(doc(db, "library", item.id));
}

// Cambia una foto por otra nueva en todas las paginas donde estaba.
export async function replaceImage(
  item: LibraryItem,
  file: File,
  email: string,
  allowed: readonly PageId[],
  canDeleteOld: boolean,
): Promise<LibraryItem> {
  const [fresh] = await uploadImages([file], email, undefined, item.pageId);
  await rewriteReferences(item, fresh.id, allowed);
  if (canDeleteOld) await deleteItem(item, allowed);
  return fresh;
}

// Cambia un video por otro (enlace nuevo) en todas las paginas donde estaba.
export async function replaceVideo(
  item: LibraryItem,
  newUrl: string,
  email: string,
  allowed: readonly PageId[],
  canDeleteOld: boolean,
): Promise<LibraryItem> {
  const fresh = await addVideoLink(newUrl, item.name, email, item.pageId);
  await rewriteReferences(item, fresh.url, allowed);
  if (canDeleteOld) await deleteItem(item, allowed);
  return fresh;
}
