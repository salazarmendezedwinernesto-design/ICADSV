"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, Film, ImagePlus, Link2, Loader2, Repeat2, Trash2, Upload, Video } from "lucide-react";
import {
  MAX_VIDEO_MB,
  addVideoLink,
  deleteItem,
  listLibrary,
  loadContentDocs,
  pageLabel,
  replaceImage,
  replaceVideo,
  uploadImages,
  uploadVideoFile,
  usageMap,
  type LibraryItem,
} from "@/lib/content/library";
import { PAGES, type PageId } from "@/lib/content/registry";
import { friendlyError } from "@/components/media-admin/useSave";
import { Button, TextInput, useToast } from "@/components/media-admin/ui";

export type MediaFilter = "all" | "image" | "video";
type Filter = MediaFilter;

export default function MediaLibrary({
  email,
  mode,
  kind = "all",
  multiple = false,
  onPick,
  allowed = [],
  isFull = false,
  scopePageId,
  uploadPageId,
  filter: filterProp,
  onFilterChange,
  scope: scopeProp,
  onScopeChange,
}: {
  email: string;
  mode: "manage" | "pick";
  kind?: Filter;
  multiple?: boolean;
  onPick?: (items: LibraryItem[]) => void;
  allowed?: readonly PageId[]; // paginas que esta persona puede editar
  isFull?: boolean; // pastor / administrador
  scopePageId?: PageId; // muestra solo lo de esa seccion
  uploadPageId?: string; // seccion a la que se asignan las subidas nuevas
  // Filtros controlados desde fuera (para que tambien filtren otras listas de la pantalla).
  filter?: MediaFilter;
  onFilterChange?: (f: MediaFilter) => void;
  scope?: string;
  onScopeChange?: (s: string) => void;
}) {
  const toast = useToast();
  const [items, setItems] = useState<LibraryItem[] | null>(null);
  const [usage, setUsage] = useState<Record<string, string[]>>({});
  const [scopeInner, setScopeInner] = useState<string>(scopePageId ?? "all");
  const [filterInner, setFilterInner] = useState<Filter>(kind);
  const scope = scopeProp ?? scopeInner;
  const filter = filterProp ?? filterInner;
  const setScope = (v: string) => (onScopeChange ? onScopeChange(v) : setScopeInner(v));
  const setFilter = (v: Filter) => (onFilterChange ? onFilterChange(v) : setFilterInner(v));
  const [busy, setBusy] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [showLink, setShowLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkName, setLinkName] = useState("");
  const imgInput = useRef<HTMLInputElement>(null);
  const vidInput = useRef<HTMLInputElement>(null);
  const swapInput = useRef<HTMLInputElement>(null);
  const swapTarget = useRef<LibraryItem | null>(null);

  const tag = uploadPageId ?? scopePageId ?? (scope !== "all" ? scope : "");

  const load = useCallback(() => {
    Promise.all([listLibrary(), mode === "manage" ? loadContentDocs() : Promise.resolve([])])
      .then(([list, docs]) => {
        setItems(list);
        setUsage(mode === "manage" ? usageMap(list, docs) : {});
      })
      .catch((e) => {
        toast(friendlyError(e), "error");
        setItems([]);
      });
  }, [toast, mode]);
  useEffect(load, [load]);

  const canImages = kind !== "video";
  const canVideos = kind !== "image";

  const visible = useMemo(
    () =>
      (items ?? []).filter((i) => {
        if (filter !== "all" && i.type !== filter) return false;
        if (mode === "manage" && scope !== "all") {
          return i.pageId === scope || (usage[i.id] ?? []).includes(scope);
        }
        return true;
      }),
    [items, filter, scope, usage, mode],
  );

  const canDelete = (i: LibraryItem) => isFull || i.createdBy === email;

  async function run<T>(label: string, fn: () => Promise<T>) {
    setBusy(label);
    try {
      return await fn();
    } catch (e) {
      toast(e instanceof Error && !("code" in e) ? e.message : friendlyError(e), "error");
      return null;
    } finally {
      setBusy("");
    }
  }

  async function onImages(files: FileList | null) {
    if (!files?.length) return;
    const list = Array.from(files);
    const added = await run(`Subiendo fotos (0/${list.length})…`, () =>
      uploadImages(list, email, (d, t) => setBusy(`Subiendo fotos (${d}/${t})…`), tag),
    );
    if (added) {
      setItems((cur) => [...[...added].reverse(), ...(cur ?? [])]);
      toast(added.length === 1 ? "Foto subida" : `${added.length} fotos subidas`, "ok");
      if (mode === "pick") setSelected((s) => (multiple ? [...s, ...added.map((a) => a.id)] : [added[0].id]));
    }
  }

  async function onVideoFile(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const added = await run("Subiendo video (0%)…", () =>
      uploadVideoFile(file, email, (p) => setBusy(`Subiendo video (${p}%)…`), tag),
    );
    if (added) {
      setItems((cur) => [added, ...(cur ?? [])]);
      toast("Video subido", "ok");
    }
  }

  async function onAddLink(e: React.FormEvent) {
    e.preventDefault();
    const added = await run("Agregando video…", () => addVideoLink(linkUrl, linkName, email, tag));
    if (added) {
      setItems((cur) => [added, ...(cur ?? [])]);
      setLinkUrl("");
      setLinkName("");
      setShowLink(false);
      toast("Video agregado", "ok");
    }
  }

  async function onDelete(item: LibraryItem) {
    const used = usage[item.id] ?? [];
    const msg = used.length
      ? `“${item.name}” se usa en: ${used.map(pageLabel).join(", ")}.\n\nSi la borras, se quitará de esas páginas (las fotos fijas vuelven a la original). ¿Borrar de todos modos?`
      : `¿Borrar “${item.name}” para siempre?`;
    if (!confirm(msg)) return;
    const ok = await run("Borrando…", () => deleteItem(item, allowed));
    if (ok !== null) {
      toast("Archivo borrado", "ok");
      load();
    }
  }

  async function onSwapImage(file: File | undefined) {
    const item = swapTarget.current;
    swapTarget.current = null;
    if (!file || !item) return;
    const fresh = await run("Cambiando foto…", () => replaceImage(item, file, email, allowed, canDelete(item)));
    if (fresh) {
      toast("Foto cambiada en todas las páginas donde se usaba", "ok");
      load();
    }
  }

  async function onSwapVideo(item: LibraryItem) {
    const url = window.prompt("Pega el enlace del video nuevo (YouTube o Facebook):");
    if (!url) return;
    const fresh = await run("Cambiando video…", () => replaceVideo(item, url, email, allowed, canDelete(item)));
    if (fresh) {
      toast("Video cambiado en todas las páginas donde se usaba", "ok");
      load();
    }
  }

  function toggle(item: LibraryItem) {
    if (mode === "manage") return;
    if (!multiple) {
      onPick?.([item]);
      return;
    }
    setSelected((s) => (s.includes(item.id) ? s.filter((x) => x !== item.id) : [...s, item.id]));
  }

  const btn =
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px] text-white transition-colors hover:border-white/40 hover:bg-white/5 disabled:opacity-40";
  const small =
    "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-30";

  return (
    <div className="text-white">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {kind === "all" ? (
            <div className="flex gap-1 rounded-full bg-white/5 p-1">
              {(["all", "image", "video"] as Filter[]).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[1px] ${
                    filter === f ? "bg-[#2979D6] text-white" : "text-white/60 hover:text-white"
                  }`}
                >
                  {f === "all" ? "Todo" : f === "image" ? "Fotos" : "Videos"}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/60">{kind === "image" ? "Tus fotos" : "Tus videos"}</p>
          )}
          {mode === "manage" && !scopePageId && (
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              aria-label="Sección"
              className="rounded-lg border border-white/15 bg-black/60 px-3 py-2.5 text-xs font-bold uppercase tracking-wider text-white"
            >
              <option value="all">Todas las secciones</option>
              {PAGES.filter((p) => isFull || allowed.includes(p.id)).map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {canImages && (
            <>
              <button type="button" className={btn} onClick={() => imgInput.current?.click()} disabled={!!busy}>
                <ImagePlus className="h-4 w-4" /> Subir fotos
              </button>
              <input ref={imgInput} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only"
                onChange={(e) => { onImages(e.target.files); e.target.value = ""; }} />
            </>
          )}
          {canVideos && (
            <>
              <button type="button" className={btn} onClick={() => setShowLink((v) => !v)} disabled={!!busy}>
                <Link2 className="h-4 w-4" /> Video por enlace
              </button>
              <button type="button" className={btn} onClick={() => vidInput.current?.click()} disabled={!!busy}>
                <Upload className="h-4 w-4" /> Subir video
              </button>
              <input ref={vidInput} type="file" accept="video/*" className="sr-only"
                onChange={(e) => { onVideoFile(e.target.files); e.target.value = ""; }} />
            </>
          )}
          <input ref={swapInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only"
            onChange={(e) => { onSwapImage(e.target.files?.[0]); e.target.value = ""; }} />
        </div>
      </div>

      {tag && mode === "manage" && (
        <p className="mt-3 text-xs text-white/40">Lo que subas aquí quedará asignado a: {pageLabel(tag)}.</p>
      )}

      {showLink && canVideos && (
        <form onSubmit={onAddLink} className="mt-4 space-y-3 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm text-white/70">
            Pega el enlace de un video de <b>YouTube</b> o de un video de <b>Facebook</b>.
            (Subir el archivo directamente solo funciona si el sitio tiene Firebase Storage activado; hasta
            {" "}{MAX_VIDEO_MB} MB.)
          </p>
          <TextInput required placeholder="https://www.youtube.com/watch?v=…" value={linkUrl} onChange={(e) => setLinkUrl(e.target.value)} />
          <TextInput placeholder="Nombre del video (opcional)" value={linkName} onChange={(e) => setLinkName(e.target.value)} />
          <Button type="submit" loading={!!busy}>Agregar video</Button>
        </form>
      )}

      {busy && (
        <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
          <Loader2 className="h-4 w-4 animate-spin" /> {busy}
        </p>
      )}

      {items === null ? (
        <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-white/40" /></div>
      ) : visible.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-white/15 p-10 text-center text-sm text-white/50">
          Todavía no hay archivos aquí. Usa los botones de arriba para subir fotos o videos.
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {visible.map((item) => {
            const on = selected.includes(item.id);
            const used = usage[item.id] ?? [];
            return (
              <div key={item.id} className={`relative flex flex-col overflow-hidden rounded-xl border bg-black/40 ${on ? "border-[#2979D6] ring-2 ring-[#2979D6]" : "border-white/10"}`}>
                <button type="button" onClick={() => toggle(item)} className={`relative block aspect-4/3 w-full ${mode === "pick" ? "cursor-pointer" : "cursor-default"}`}>
                  {item.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.thumb} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-white/40"><Film className="h-9 w-9" /></span>
                  )}
                  {item.type === "video" && (
                    <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wider">
                      <Video className="h-3 w-3" /> Video
                    </span>
                  )}
                  {on && <span className="absolute right-2 top-2 rounded-full bg-[#2979D6] p-1"><Check className="h-4 w-4" /></span>}
                </button>
                <div className="flex flex-1 flex-col gap-1.5 p-2.5">
                  <p className="truncate text-xs font-semibold text-white/90" title={item.name}>{item.name}</p>
                  {mode === "manage" && (
                    <>
                      <p className={`text-[11px] leading-snug ${used.length ? "text-emerald-300" : "text-white/40"}`}>
                        {used.length ? `En uso: ${used.map(pageLabel).join(", ")}` : "Sin usar todavía"}
                      </p>
                      {item.pageId && <p className="text-[11px] text-white/35">Subido en: {pageLabel(item.pageId)}</p>}
                      <div className="mt-auto flex gap-1 pt-1">
                        <button type="button" disabled={!!busy || (item.kind === "file")} title={item.kind === "file" ? "Sube un video nuevo y bórralo" : "Cambiar por otro"}
                          onClick={() => { if (item.type === "image") { swapTarget.current = item; swapInput.current?.click(); } else onSwapVideo(item); }}
                          className={`${small} bg-white/10 text-white hover:bg-white/20`}>
                          <Repeat2 className="h-3.5 w-3.5" /> Cambiar
                        </button>
                        <button type="button" disabled={!!busy || !canDelete(item)} title={canDelete(item) ? "Borrar" : "Solo el pastor, el administrador o quien lo subió puede borrarlo"}
                          onClick={() => onDelete(item)}
                          className={`${small} text-[#ff8f99] hover:bg-[#D92D3F] hover:text-white`}>
                          <Trash2 className="h-3.5 w-3.5" /> Borrar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {mode === "pick" && multiple && (
        <div className="sticky bottom-0 mt-6 flex justify-end bg-linear-to-t from-[#111] to-transparent pt-4">
          <Button type="button" disabled={selected.length === 0}
            onClick={() => onPick?.((items ?? []).filter((i) => selected.includes(i.id)))}>
            Usar {selected.length || ""} seleccionada{selected.length === 1 ? "" : "s"}
          </Button>
        </div>
      )}
    </div>
  );
}
