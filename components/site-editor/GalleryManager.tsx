"use client";

import { ArrowLeft, ArrowRight, Plus, RotateCcw, Trash2, X } from "lucide-react";
import { PAGE_BY_ID, type PageId } from "@/lib/content/registry";
import { useImageSrc, usePageDoc } from "@/lib/content/hooks";
import { useEditApi } from "./editContext";

function Thumb({ entry }: { entry: string }) {
  const src = useImageSrc(entry);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <div className="h-full w-full animate-pulse bg-white/10" />;
}

// Ventana para agregar, quitar y ordenar las fotos de los carruseles de la pagina.
export function GalleryManager({ pageId, onClose }: { pageId: PageId; onClose: () => void }) {
  const api = useEditApi();
  const doc = usePageDoc(pageId);
  const page = PAGE_BY_ID[pageId];
  if (!api) return null;

  const set = (key: string, list: string[] | null) =>
    api.update(pageId, (d) => {
      const galleries = { ...d.galleries };
      if (list === null) delete galleries[key];
      else galleries[key] = list;
      return { ...d, galleries };
    });

  return (
    <div data-icad-ui className="fixed inset-0 z-2100 flex items-end justify-center bg-black/70 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#111] text-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-extrabold">Fotos de los carruseles</h2>
          <button type="button" aria-label="Cerrar" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-8 overflow-y-auto p-5">
          {page.galleries.map((g) => {
            const custom = doc?.galleries?.[g.key];
            const items = custom ?? g.defaults;
            return (
              <div key={g.key}>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-bold">{g.label} <span className="font-normal text-white/50">({items.length})</span></p>
                  <div className="flex gap-2">
                    <button type="button" className="flex items-center gap-2 rounded-lg bg-[#2979D6] px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px]"
                      onClick={async () => {
                        const r = await api.pickMedia({ kind: "image", multiple: true, title: "Agregar fotos" });
                        if (r && "items" in r) set(g.key, [...items, ...r.items.map((x) => x.id)]);
                      }}>
                      <Plus className="h-4 w-4" /> Agregar fotos
                    </button>
                    {custom && (
                      <button type="button" onClick={() => set(g.key, null)} className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px] hover:bg-white/10">
                        <RotateCcw className="h-4 w-4" /> Originales
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {items.map((entry, i) => (
                    <div key={`${entry}-${i}`} className="relative aspect-4/3 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                      <Thumb entry={entry} />
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/75 p-1.5">
                        <div className="flex gap-1">
                          <button type="button" aria-label="Mover antes" disabled={i === 0} className="rounded p-1.5 hover:bg-white/15 disabled:opacity-30"
                            onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; set(g.key, n); }}><ArrowLeft className="h-4 w-4" /></button>
                          <button type="button" aria-label="Mover después" disabled={i === items.length - 1} className="rounded p-1.5 hover:bg-white/15 disabled:opacity-30"
                            onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; set(g.key, n); }}><ArrowRight className="h-4 w-4" /></button>
                        </div>
                        <button type="button" aria-label="Quitar foto" className="rounded p-1.5 text-[#ff8f99] hover:bg-[#D92D3F] hover:text-white"
                          onClick={() => set(g.key, items.filter((_, k) => k !== i))}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && <p className="col-span-full rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-white/50">Sin fotos. Agrega algunas o vuelve a las originales.</p>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-right">
          <button type="button" onClick={onClose} className="rounded-lg bg-white px-6 py-3 text-xs font-bold uppercase tracking-[2px] text-black">Listo</button>
        </div>
      </div>
    </div>
  );
}
