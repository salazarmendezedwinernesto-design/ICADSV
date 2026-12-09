"use client";

import { useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { pageOfNamespace, type PageId } from "./registry";
import { useEditState } from "./editState";
import {
  ensureImage,
  getCachedImage,
  getPageDoc,
  loadPage,
  useContentVersion,
} from "./store";
import { isRich, richHtml, richToPlain } from "./rich";
import { isStaticSrc, type PageDoc } from "./types";

export type ContentT = ((
  key: string,
  values?: Record<string, string | number>,
) => string) & {
  has: (key: string) => boolean;
  // Texto original (el de messages/es.json), sin cambios del panel.
  original: (key: string) => string;
  // Texto guardado desde el panel tal cual (puede traer formato), o null.
  raw: (key: string) => string | null;
  // HTML limpio si ese texto tiene formato, o null.
  richHtml: (key: string) => string | null;
  ns: string;
  pageId: PageId | null;
};

function interpolate(text: string, values?: Record<string, string | number>) {
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (m, k: string) =>
    k in values ? String(values[k]) : m,
  );
}

// Devuelve el documento personalizado de una pagina (o null si aun no llega).
export function usePageDoc(pageId: PageId | null): PageDoc | null {
  useContentVersion();
  useEffect(() => {
    if (pageId) loadPage(pageId);
  }, [pageId]);
  return pageId ? getPageDoc(pageId) : null;
}

// Reemplazo de useTranslations: si alguien edito ese texto se usa la version
// editada; si no, el texto original de messages/es.json.
export function useContentT(namespace: string): ContentT {
  const t = useTranslations(namespace);
  const pageId = pageOfNamespace(namespace);
  const doc = usePageDoc(pageId);

  return useMemo(() => {
    const texts = doc?.texts ?? {};
    const custom = (key: string) => {
      const v = texts[`${namespace}.${key}`];
      return typeof v === "string" && v !== "" ? v : null;
    };
    const translate = (key: string, values?: Record<string, string | number>) => {
      const c = custom(key);
      return c !== null ? interpolate(isRich(c) ? richToPlain(c) : c, values) : t(key, values);
    };
    return Object.assign(translate, {
      has: (key: string) => custom(key) !== null || t.has(key),
      original: (key: string) => t(key),
      raw: (key: string) => custom(key),
      richHtml: (key: string) => {
        const c = custom(key);
        return isRich(c) ? richHtml(c) : null;
      },
      ns: namespace,
      pageId,
    }) as ContentT;
  }, [t, doc, namespace, pageId]);
}

// Convierte lo guardado (ruta, id o data URL) en algo que el navegador muestre.
function resolveSrc(entry: string | undefined): string | undefined {
  if (!entry) return undefined;
  if (isStaticSrc(entry)) return entry;
  return getCachedImage(entry);
}

// Foto de un espacio fijo de la pagina. En modo edicion se le agrega una marca
// (#icad=pagina|espacio) para que el editor sepa que se puede cambiar al hacer clic.
export function useSiteImage(pageId: PageId, slot: string, fallback: string): string {
  const doc = usePageDoc(pageId);
  const version = useContentVersion();
  const edit = useEditState();
  const entry = doc?.images?.[slot];

  useEffect(() => {
    if (entry && !isStaticSrc(entry)) ensureImage(entry);
  }, [entry]);

  const editable = edit.active && edit.allowed.has(pageId);
  return useMemo(() => {
    const src = resolveSrc(entry) || fallback;
    return editable ? `${src}#icad=${pageId}|${slot}` : src;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry, fallback, version, editable, pageId, slot]);
}

// Lista de fotos de una galeria. Mientras las fotos propias se descargan se
// muestran las originales, y se cambia a la lista nueva de una sola vez.
export function useSiteGallery(
  pageId: PageId,
  slot: string,
  defaults: readonly string[],
): string[] {
  const doc = usePageDoc(pageId);
  const version = useContentVersion();
  const entries = doc?.galleries?.[slot];

  useEffect(() => {
    entries?.forEach((e) => {
      if (!isStaticSrc(e)) ensureImage(e);
    });
  }, [entries]);

  return useMemo(() => {
    if (!entries) return [...defaults];
    const resolved = entries.map((e) => resolveSrc(e));
    if (resolved.some((r) => !r)) return [...defaults];
    return resolved as string[];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entries, defaults, version]);
}

// Enlace editable. Un enlace guardado como "" significa "sin enlace".
export function useSiteLink(pageId: PageId, slot: string, fallback: string): string {
  const doc = usePageDoc(pageId);
  const v = doc?.links?.[slot];
  return typeof v === "string" ? v : fallback;
}

// Para fotos que no son de un espacio fijo (las de las secciones agregadas).
export function useImageSrc(entry: string | undefined): string {
  const version = useContentVersion();
  useEffect(() => {
    if (entry && !isStaticSrc(entry)) ensureImage(entry);
  }, [entry]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => resolveSrc(entry) ?? "", [entry, version]);
}
