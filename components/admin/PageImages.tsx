"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { PAGE_BY_ID, type GallerySlot, type ImageSlot, type PageId } from "@/lib/content/registry";
import { readPageDoc, savePage } from "@/lib/content/admin-api";
import { useImageSrc } from "@/lib/content/hooks";
import { emptyPageDoc, isStaticSrc, type PageDoc } from "@/lib/content/types";
import { friendlyError } from "@/components/media-admin/useSave";
import { useToast } from "@/components/media-admin/ui";
import { MediaPicker, type PickOptions, type PickResult } from "@/components/site-editor/MediaPicker";

const checker =
  "bg-[conic-gradient(#222_25%,#2e2e2e_0_50%,#222_0_75%,#2e2e2e_0)] bg-[length:16px_16px]";

function Thumb({ entry, contain }: { entry: string; contain?: boolean }) {
  const src = useImageSrc(entry);
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={`h-full w-full ${contain ? "object-contain p-2" : "object-cover"}`} />
  ) : (
    <div className="flex h-full w-full items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
  );
}

const Badge = ({ custom }: { custom: boolean }) => (
  <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${custom ? "bg-[#2979D6]/20 text-[#8EC5F5]" : "bg-white/10 text-white/60"}`}>
    {custom ? "Cambiada" : "Original del sitio"}
  </span>
);

const btn =
  "inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-[11px] font-bold uppercase tracking-wider transition-colors disabled:opacity-40";

// Todas las fotos, logos y carruseles que hoy tiene una pagina (las que trae el
// sitio y las cambiadas), con opcion de cambiarlas o volver a la original.
export default function PageImages({ pageId, email }: { pageId: PageId; email: string }) {
  const page = PAGE_BY_ID[pageId];
  const toast = useToast();
  const [doc, setDoc] = useState<PageDoc | null>(null);
  const [busy, setBusy] = useState(false);
  const [picker, setPicker] = useState<{ opts: PickOptions; resolve: (r: PickResult | null) => void } | null>(null);

  useEffect(() => {
    let cancelled = false;
    readPageDoc(pageId)
      .then((d) => !cancelled && setDoc(d))
      .catch((e) => {
        // Sin conexion: se muestran igual las fotos originales del sitio.
        if (cancelled) return;
        toast(friendlyError(e), "error");
        setDoc(emptyPageDoc());
      });
    return () => {
      cancelled = true;
    };
  }, [pageId, toast]);

  const pick = (opts: PickOptions) =>
    new Promise<PickResult | null>((resolve) => setPicker({ opts, resolve }));

  // Cada cambio se guarda al momento: se lee lo ultimo, se modifica y se publica.
  async function persist(fn: (d: PageDoc) => PageDoc, ok: string) {
    setBusy(true);
    try {
      const cur = await readPageDoc(pageId);
      const n = fn(cur);
      const saved = await savePage(
        pageId,
        { texts: n.texts, images: n.images, galleries: n.galleries, links: n.links, layout: n.layout },
        email,
      );
      setDoc(saved);
      toast(ok, "ok");
    } catch (e) {
      toast(friendlyError(e), "error");
    } finally {
      setBusy(false);
    }
  }

  if (!doc) {
    return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-white/40" /></div>;
  }

  const changeImage = async (s: ImageSlot) => {
    const r = await pick({ kind: "image", allowReset: true, title: `Cambiar: ${s.label}` });
    if (!r) return;
    await persist((d) => {
      const images = { ...d.images };
      if ("reset" in r) delete images[s.key];
      else if (r.items[0]) images[s.key] = r.items[0].id;
      return { ...d, images };
    }, "Foto actualizada en el sitio");
  };

  const setGallery = (g: GallerySlot, list: string[] | null, ok: string) =>
    persist((d) => {
      const galleries = { ...d.galleries };
      if (list === null) delete galleries[g.key];
      else galleries[g.key] = list;
      return { ...d, galleries };
    }, ok);

  const sections: string[] = [];
  [...page.images, ...page.galleries].forEach((x) => sections.includes(x.section) || sections.push(x.section));

  if (sections.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-white/15 p-6 text-sm text-white/50">
        Esta página no tiene fotos fijas que cambiar. Si agregas secciones con fotos desde “Editar página”, aparecerán abajo en “Archivos subidos”.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {sections.map((section) => (
        <div key={section}>
          <h3 className="mb-4 text-xs font-bold uppercase tracking-[3px] text-[#8EC5F5]">
            {page.sectionLabels[section] ?? section}
          </h3>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {page.images.filter((s) => s.section === section).map((s) => {
              const id = doc.images[s.key];
              const custom = !!id;
              return (
                <div key={s.key} className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-black/40">
                  <div className={`aspect-4/3 w-full ${s.transparent ? checker : ""}`}>
                    <Thumb entry={id || s.fallback} contain={s.transparent} />
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-3">
                    <p className="text-sm font-semibold text-white">{s.label}</p>
                    <Badge custom={custom} />
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                      <button type="button" disabled={busy} onClick={() => changeImage(s)} className={`${btn} bg-white/10 text-white hover:bg-white/20`}>
                        <ImagePlus className="h-3.5 w-3.5" /> Cambiar
                      </button>
                      {custom && (
                        <button type="button" disabled={busy}
                          onClick={() => persist((d) => { const images = { ...d.images }; delete images[s.key]; return { ...d, images }; }, "Se volvió a la foto original")}
                          className={`${btn} text-white/60 hover:bg-white/10 hover:text-white`}>
                          <RotateCcw className="h-3.5 w-3.5" /> Original
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {page.galleries.filter((g) => g.section === section).map((g) => {
            const custom = doc.galleries[g.key];
            const items = custom ?? g.defaults;
            return (
              <div key={g.key} className="mt-6 rounded-xl border border-white/10 p-4">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-bold text-white">
                    {g.label} <span className="font-normal text-white/50">({items.length} fotos)</span>{" "}
                    <Badge custom={!!custom} />
                  </p>
                  <div className="flex gap-2">
                    <button type="button" disabled={busy} className={`${btn} bg-[#2979D6] text-white`}
                      onClick={async () => {
                        const r = await pick({ kind: "image", multiple: true, title: "Agregar fotos" });
                        if (r && "items" in r) setGallery(g, [...items, ...r.items.map((x) => x.id)], "Fotos agregadas");
                      }}>
                      <Plus className="h-3.5 w-3.5" /> Agregar fotos
                    </button>
                    {custom && (
                      <button type="button" disabled={busy} onClick={() => setGallery(g, null, "Se volvió a las fotos originales")} className={`${btn} border border-white/15 text-white hover:bg-white/10`}>
                        <RotateCcw className="h-3.5 w-3.5" /> Originales
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                  {items.map((entry, i) => (
                    <div key={`${entry}-${i}`} className="relative aspect-4/3 overflow-hidden rounded-lg border border-white/10 bg-black/40">
                      <Thumb entry={entry} />
                      {isStaticSrc(entry) && <span className="absolute left-1.5 top-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white/70">Original</span>}
                      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/75 p-1">
                        <div className="flex">
                          <button type="button" aria-label="Mover antes" disabled={busy || i === 0} className="rounded p-1.5 hover:bg-white/15 disabled:opacity-30"
                            onClick={() => { const n = [...items]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setGallery(g, n, "Orden actualizado"); }}><ArrowLeft className="h-4 w-4" /></button>
                          <button type="button" aria-label="Mover después" disabled={busy || i === items.length - 1} className="rounded p-1.5 hover:bg-white/15 disabled:opacity-30"
                            onClick={() => { const n = [...items]; [n[i + 1], n[i]] = [n[i], n[i + 1]]; setGallery(g, n, "Orden actualizado"); }}><ArrowRight className="h-4 w-4" /></button>
                        </div>
                        <button type="button" aria-label="Quitar foto" disabled={busy} className="rounded p-1.5 text-[#ff8f99] hover:bg-[#D92D3F] hover:text-white disabled:opacity-30"
                          onClick={() => confirm("¿Quitar esta foto del carrusel?") && setGallery(g, items.filter((_, k) => k !== i), "Foto quitada")}><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      {picker && (
        <MediaPicker
          email={email}
          pageId={pageId}
          options={picker.opts}
          onClose={(r) => {
            picker.resolve(r);
            setPicker(null);
          }}
        />
      )}
    </div>
  );
}
