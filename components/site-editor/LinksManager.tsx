"use client";

import { X } from "lucide-react";
import { PAGE_BY_ID, type LinkSlot, type PageId } from "@/lib/content/registry";
import { useEditState } from "@/lib/content/editState";
import { usePageDoc } from "@/lib/content/hooks";
import { useEditApi } from "./editContext";

function LinkRow({ pageId, link }: { pageId: PageId; link: LinkSlot }) {
  const api = useEditApi();
  const doc = usePageDoc(pageId);
  const value = doc?.links?.[link.key] ?? link.fallback;
  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-[1.5px] text-white/60">{link.label}</label>
      <input
        value={value}
        placeholder="https://"
        onChange={(e) => {
          const v = e.target.value;
          api?.update(pageId, (d) => {
            const links = { ...d.links };
            if (v === link.fallback) delete links[link.key];
            else links[link.key] = v;
            return { ...d, links };
          });
        }}
        className="w-full rounded-lg border border-white/15 bg-black/40 px-4 py-3 text-sm text-white placeholder:text-white/30"
      />
      {link.hint && <p className="mt-1.5 text-xs text-white/40">{link.hint}</p>}
    </div>
  );
}

// Ventana para cambiar los enlaces de la pagina (WhatsApp, Instagram, redes…).
export function LinksManager({ pageId, onClose }: { pageId: PageId; onClose: () => void }) {
  const edit = useEditState();
  const groups: PageId[] = [pageId, "general"].filter(
    (p, i, a) => a.indexOf(p) === i && edit.allowed.has(p as PageId) && PAGE_BY_ID[p as PageId].links.length > 0,
  ) as PageId[];

  return (
    <div data-icad-ui className="fixed inset-0 z-2100 flex items-end justify-center bg-black/70 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#111] text-white shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-extrabold">Enlaces y redes sociales</h2>
          <button type="button" aria-label="Cerrar" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-8 overflow-y-auto p-5">
          {groups.map((g) => (
            <div key={g} className="space-y-5">
              <p className="text-sm font-bold text-[#8EC5F5]">{g === "general" ? "En todo el sitio (pie de página)" : PAGE_BY_ID[g].label}</p>
              {PAGE_BY_ID[g].links.map((l) => <LinkRow key={l.key} pageId={g} link={l} />)}
            </div>
          ))}
          <p className="text-xs text-white/40">Si dejas un enlace vacío, ese botón o icono no se mostrará. Recuerda pulsar “Guardar” al terminar.</p>
        </div>
        <div className="border-t border-white/10 px-5 py-4 text-right">
          <button type="button" onClick={onClose} className="rounded-lg bg-white px-6 py-3 text-xs font-bold uppercase tracking-[2px] text-black">Listo</button>
        </div>
      </div>
    </div>
  );
}
