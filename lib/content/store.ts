"use client";

// Almacen en el navegador del contenido editable. Cada pagina lee UN documento
// de Firestore (content/{pageId}); las fotos personalizadas se piden solo si
// la pagina las usa. El ultimo contenido se guarda en localStorage para que la
// siguiente visita no parpadee con el texto original.

import { useSyncExternalStore } from "react";
import { getDb } from "@/lib/firebase/client";
import type { PageId } from "./registry";
import { emptyPageDoc, normalizePageDoc, type PageDoc } from "./types";

const CACHE_PREFIX = "icad:content:v1:";

const docs = new Map<PageId, PageDoc>();
const started = new Set<PageId>();
const images = new Map<string, string>();
const imageRequested = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Numero que cambia cada vez que llega contenido nuevo; sirve para re-renderizar.
export function useContentVersion(): number {
  return useSyncExternalStore(
    subscribe,
    () => version,
    () => 0,
  );
}

export function getPageDoc(pageId: PageId): PageDoc | null {
  return docs.get(pageId) ?? null;
}

export function getCachedImage(id: string): string | undefined {
  return images.get(id);
}

function readCache(pageId: PageId): PageDoc | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + pageId);
    return raw ? normalizePageDoc(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function writeCache(pageId: PageId, doc: PageDoc) {
  try {
    localStorage.setItem(CACHE_PREFIX + pageId, JSON.stringify(doc));
  } catch {
    // Almacenamiento lleno o bloqueado: no pasa nada.
  }
}

// Carga (una sola vez por pagina) el contenido personalizado.
export function loadPage(pageId: PageId): void {
  if (typeof window === "undefined" || started.has(pageId)) return;
  started.add(pageId);

  const cached = readCache(pageId);
  if (cached) {
    docs.set(pageId, cached);
    emit();
  }

  (async () => {
    try {
      const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
      const snap = await fs.getDoc(fs.doc(db, "content", pageId));
      const fresh = snap.exists() ? normalizePageDoc(snap.data()) : emptyPageDoc();
      docs.set(pageId, fresh);
      writeCache(pageId, fresh);
      emit();
    } catch {
      // Sin conexion: se queda lo que haya en cache o el contenido original.
    }
  })();
}

// Pone el contenido de una pagina en memoria. Con persist en false (borradores
// del editor) no se guarda en el cache del navegador.
export function setPageDoc(pageId: PageId, doc: PageDoc, persist = true): void {
  started.add(pageId);
  docs.set(pageId, doc);
  if (persist) writeCache(pageId, doc);
  emit();
}

// Lee de nuevo una pagina directamente desde Firestore (sin cache).
export async function refreshPage(pageId: PageId): Promise<PageDoc> {
  const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
  const snap = await fs.getDoc(fs.doc(db, "content", pageId));
  const fresh = snap.exists() ? normalizePageDoc(snap.data()) : emptyPageDoc();
  setPageDoc(pageId, fresh, true);
  return fresh;
}

export function ensureImage(id: string): void {
  if (typeof window === "undefined" || !id) return;
  if (images.has(id) || imageRequested.has(id)) return;
  imageRequested.add(id);
  (async () => {
    try {
      const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
      const snap = await fs.getDoc(fs.doc(db, "contentImages", id));
      const src = snap.exists() ? (snap.data() as { src?: unknown }).src : null;
      if (typeof src === "string" && src.startsWith("data:image/")) {
        images.set(id, src);
        emit();
      }
    } catch {
      imageRequested.delete(id); // permite reintentar
    }
  })();
}

// El panel guarda aqui las fotos que acaba de subir para no volver a pedirlas.
export function primeImage(id: string, src: string): void {
  images.set(id, src);
  imageRequested.add(id);
}
