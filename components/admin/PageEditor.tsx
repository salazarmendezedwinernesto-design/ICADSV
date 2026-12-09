"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, ImagePlus, Loader2, RotateCcw, Trash2 } from "lucide-react";
import messages from "@/messages/es.json";
import { PAGE_BY_ID, type GallerySlot, type ImageSlot, type LinkSlot, type PageId } from "@/lib/content/registry";
import { buildTextFields, humanizeSection, type TextField } from "@/lib/content/fields";
import { readImage, readPageDoc, savePage } from "@/lib/content/admin-api";
import { emptyPageDoc, isStaticSrc, type PageDoc } from "@/lib/content/types";
import { compressImage } from "@/lib/media/image";
import { friendlyError } from "@/components/media-admin/useSave";
import { Button, Card, Field, TextArea, TextInput, useToast } from "@/components/media-admin/ui";

// ---- fotos guardadas: se piden a Firestore solo para mostrarlas aqui ----

function useSavedImages(ids: string[]) {
  const [map, setMap] = useState<Record<string, string>>({});
  const key = ids.join("|");
  useEffect(() => {
    let cancelled = false;
    ids.forEach((id) => {
      if (map[id]) return;
      readImage(id)
        .then((src) => !cancelled && src && setMap((m) => ({ ...m, [id]: src })))
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return map;
}

const checker =
  "bg-[conic-gradient(#222_25%,#2e2e2e_0_50%,#222_0_75%,#2e2e2e_0)] bg-[length:16px_16px]";

function FilePick({
  label,
  multiple,
  transparent,
  onPick,
  className = "",
}: {
  label: string;
  multiple?: boolean;
  transparent?: boolean;
  onPick: (srcs: string[]) => void;
  className?: string;
}) {
  const toast = useToast();
  const id = useId();
  const [busy, setBusy] = useState(false);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      const out: string[] = [];
      for (const f of Array.from(files)) out.push(await compressImage(f, { transparent }));
      onPick(out);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error al procesar la foto", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <label
        htmlFor={id}
        className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[2px] text-white transition-colors hover:border-white/40 hover:bg-white/5 ${className}`}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
        {label}
      </label>
      <input
        id={id}
        type="file"
        multiple={multiple}
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={(e) => {
          handle(e.target.files);
          e.target.value = "";
        }}
      />
    </>
  );
}

// ---- una foto fija ----

function ImageSlotEditor({
  slot,
  shown,
  customized,
  onChange,
  onReset,
}: {
  slot: ImageSlot;
  shown: string;
  customized: boolean;
  onChange: (src: string) => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
      <div
        className={`flex h-32 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 sm:w-48 ${
          slot.transparent ? checker : "bg-black/40"
        }`}
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={shown} alt="" className={`h-full w-full ${slot.transparent ? "object-contain p-2" : "object-cover"}`} />
        ) : (
          <Loader2 className="h-5 w-5 animate-spin text-white/40" />
        )}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">
          {slot.label}
          {customized && <span className="ml-2 rounded bg-[#E11D2E]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ff6b78]">Cambiada</span>}
        </p>
        {slot.hint && <p className="mt-1 text-xs text-white/40">{slot.hint}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <FilePick label="Cambiar foto" transparent={slot.transparent} onPick={([s]) => onChange(s)} />
          {customized && (
            <Button type="button" variant="ghost" onClick={onReset} className="px-4 py-2.5">
              <RotateCcw className="h-4 w-4" /> Original
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---- una galeria ----

function GalleryEditor({
  slot,
  items,
  customized,
  resolve,
  onChange,
  onReset,
}: {
  slot: GallerySlot;
  items: string[];
  customized: boolean;
  resolve: (item: string) => string;
  onChange: (list: string[]) => void;
  onReset: () => void;
}) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-white">
          {slot.label} <span className="text-white/40">({items.length})</span>
          {customized && <span className="ml-2 rounded bg-[#E11D2E]/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ff6b78]">Personalizada</span>}
        </p>
        <div className="flex gap-2">
          <FilePick label="Agregar fotos" multiple onPick={(srcs) => onChange([...items, ...srcs])} />
          {customized && (
            <Button type="button" variant="ghost" onClick={onReset} className="px-4 py-2.5">
              <RotateCcw className="h-4 w-4" /> Originales
            </Button>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item, i) => {
          const src = resolve(item);
          return (
            <div key={`${item}-${i}`} className="group relative aspect-4/3 overflow-hidden rounded-lg border border-white/10 bg-black/40">
              {src ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={src} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-white/40" /></div>
              )}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-black/70 p-1.5">
                <div className="flex gap-1">
                  <button type="button" aria-label="Mover antes" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-white/80 hover:bg-white/15 disabled:opacity-30"><ArrowLeft className="h-4 w-4" /></button>
                  <button type="button" aria-label="Mover después" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="rounded p-1.5 text-white/80 hover:bg-white/15 disabled:opacity-30"><ArrowRight className="h-4 w-4" /></button>
                </div>
                <button type="button" aria-label="Quitar foto" onClick={() => onChange(items.filter((_, k) => k !== i))} className="rounded p-1.5 text-[#ff6b78] hover:bg-[#E11D2E] hover:text-white"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          );
        })}
        {items.length === 0 && (
          <p className="col-span-full rounded-lg border border-dashed border-white/15 p-6 text-center text-sm text-white/40">
            La galería está vacía. Agrega fotos o restaura las originales.
          </p>
        )}
      </div>
    </div>
  );
}

// ---- editor de la pagina ----

export default function PageEditor({
  pageId,
  email,
  onDirtyChange,
}: {
  pageId: PageId;
  email: string;
  onDirtyChange: (dirty: boolean) => void;
}) {
  const page = PAGE_BY_ID[pageId];
  const toast = useToast();
  const [saved, setSaved] = useState<PageDoc | null>(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  // Borrador: lo que se edita antes de pulsar "Guardar".
  const [texts, setTexts] = useState<Record<string, string>>({});
  const [links, setLinks] = useState<Record<string, string>>({});
  // undefined = sin cambios, string = foto nueva, null = volver a la original
  const [images, setImages] = useState<Record<string, string | null>>({});
  const [galleries, setGalleries] = useState<Record<string, string[] | null>>({});

  function adopt(doc: PageDoc) {
    setSaved(doc);
    setTexts({ ...doc.texts });
    setLinks({ ...doc.links });
    setImages({});
    setGalleries({});
  }

  useEffect(() => {
    let cancelled = false;
    readPageDoc(pageId)
      .then((d) => !cancelled && adopt(d))
      .catch((e) => {
        if (cancelled) return;
        setLoadError(friendlyError(e));
        adopt(emptyPageDoc());
      });
    return () => {
      cancelled = true;
    };
  }, [pageId]);

  const fields = useMemo(() => buildTextFields(page, messages as never), [page]);

  const dirty = useMemo(() => {
    if (!saved) return false;
    const eq = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    return (
      !eq(texts, saved.texts) ||
      !eq(links, saved.links) ||
      Object.keys(images).length > 0 ||
      Object.keys(galleries).length > 0
    );
  }, [saved, texts, links, images, galleries]);

  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // Fotos guardadas que hay que mostrar en el panel.
  const savedIds = useMemo(() => {
    if (!saved) return [];
    return [...new Set([...Object.values(saved.images), ...Object.values(saved.galleries).flat()].filter((v) => !isStaticSrc(v)))];
  }, [saved]);
  const savedSrc = useSavedImages(savedIds);

  const resolve = (item: string) => (isStaticSrc(item) || item.startsWith("data:") ? item : savedSrc[item] ?? "");

  function imageShown(s: ImageSlot): string {
    const d = images[s.key];
    if (typeof d === "string") return d;
    if (d === null) return s.fallback;
    const id = saved?.images[s.key];
    return id ? savedSrc[id] ?? "" : s.fallback;
  }
  const imageCustomized = (s: ImageSlot) => {
    const d = images[s.key];
    return typeof d === "string" || (d === undefined && !!saved?.images[s.key]);
  };

  function galleryItems(g: GallerySlot): string[] {
    const d = galleries[g.key];
    if (d) return d;
    if (d === null) return g.defaults;
    return saved?.galleries[g.key] ?? g.defaults;
  }
  const galleryCustomized = (g: GallerySlot) => {
    const d = galleries[g.key];
    return d ? true : d === null ? false : !!saved?.galleries[g.key];
  };

  function setText(f: TextField, v: string) {
    setTexts((t) => {
      const n = { ...t };
      if (v === f.original || v.trim() === "") delete n[f.key];
      else n[f.key] = v;
      return n;
    });
  }
  function setLink(l: LinkSlot, v: string) {
    setLinks((t) => {
      const n = { ...t };
      if (v === l.fallback) delete n[l.key];
      else n[l.key] = v;
      return n;
    });
  }

  async function save() {
    if (!saved) return;
    setSaving(true);
    try {
      const imgs: Record<string, string | null> = {};
      for (const s of page.images) {
        const d = images[s.key];
        imgs[s.key] = d === undefined ? saved.images[s.key] ?? null : d;
      }
      const gals: Record<string, string[] | null> = {};
      for (const g of page.galleries) {
        const d = galleries[g.key];
        gals[g.key] = d === undefined ? saved.galleries[g.key] ?? null : d;
      }
      const next = await savePage(pageId, { texts, links, images: imgs, galleries: gals }, email);
      adopt(next);
      toast("Cambios guardados. Ya se ven en el sitio.", "ok");
    } catch (e) {
      toast(friendlyError(e), "error");
    } finally {
      setSaving(false);
    }
  }

  if (!saved) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-white/40" />
      </div>
    );
  }

  // Secciones en orden: primero las que traen textos, luego las que solo tienen fotos/enlaces.
  const sections: string[] = [];
  const add = (s: string) => sections.includes(s) || sections.push(s);
  fields.forEach((f) => add(f.section));
  [...page.images, ...page.galleries, ...page.links].forEach((x) => add(x.section));

  return (
    <div className="space-y-6 pb-28">
      {loadError && (
        <p className="rounded-lg border border-amber-500/30 bg-amber-950/40 p-3 text-sm text-amber-200">
          No se pudo leer lo guardado ({loadError}). Lo que cambies puede sobrescribirlo.
        </p>
      )}

      {sections.map((section) => {
        const sImages = page.images.filter((x) => x.section === section);
        const sGalleries = page.galleries.filter((x) => x.section === section);
        const sLinks = page.links.filter((x) => x.section === section);
        const sFields = fields.filter((f) => f.section === section && !f.isAlt);
        const sAlts = fields.filter((f) => f.section === section && f.isAlt);
        return (
          <Card key={section} title={humanizeSection(page, section)}>
            <div className="space-y-7">
              {sImages.map((s) => (
                <ImageSlotEditor
                  key={s.key}
                  slot={s}
                  shown={imageShown(s)}
                  customized={imageCustomized(s)}
                  onChange={(src) => setImages((m) => ({ ...m, [s.key]: src }))}
                  onReset={() => setImages((m) => ({ ...m, [s.key]: null }))}
                />
              ))}
              {sGalleries.map((g) => (
                <GalleryEditor
                  key={g.key}
                  slot={g}
                  items={galleryItems(g)}
                  customized={galleryCustomized(g)}
                  resolve={resolve}
                  onChange={(list) =>
                    setGalleries((m) => ({
                      ...m,
                      [g.key]: JSON.stringify(list) === JSON.stringify(g.defaults) ? null : list,
                    }))
                  }
                  onReset={() => setGalleries((m) => ({ ...m, [g.key]: null }))}
                />
              ))}
              {sLinks.map((l) => (
                <Field key={l.key} label={l.label} hint={l.hint}>
                  <TextInput
                    type="url"
                    placeholder="https://"
                    value={links[l.key] ?? l.fallback}
                    onChange={(e) => setLink(l, e.target.value)}
                  />
                </Field>
              ))}
              {sFields.map((f) => (
                <TextFieldEditor key={f.key} f={f} value={texts[f.key]} onChange={(v) => setText(f, v)} />
              ))}
              {sAlts.length > 0 && (
                <details className="rounded-lg border border-white/10 p-4">
                  <summary className="cursor-pointer text-xs font-bold uppercase tracking-[2px] text-white/50">
                    Descripciones de fotos (accesibilidad)
                  </summary>
                  <div className="mt-4 space-y-5">
                    {sAlts.map((f) => (
                      <TextFieldEditor key={f.key} f={f} value={texts[f.key]} onChange={(v) => setText(f, v)} />
                    ))}
                  </div>
                </details>
              )}
            </div>
          </Card>
        );
      })}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0A0A0A]/95 px-4 py-3 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-white/50">{dirty ? "Tienes cambios sin guardar." : "Todo guardado."}</p>
          <div className="flex gap-2">
            <a
              href={page.route}
              target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-[2px] text-white/60 hover:bg-white/5 hover:text-white"
            >
              Ver página <ExternalLink className="h-4 w-4" />
            </a>
            <Button type="button" variant="ghost" disabled={!dirty || saving} onClick={() => adopt(saved)}>
              Descartar
            </Button>
            <Button type="button" loading={saving} disabled={!dirty} onClick={save}>
              Guardar cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TextFieldEditor({
  f,
  value,
  onChange,
}: {
  f: TextField;
  value: string | undefined;
  onChange: (v: string) => void;
}) {
  const custom = value !== undefined;
  const long = f.original.length > 70 || f.original.includes("\n");
  const shown = value ?? f.original;
  return (
    <div>
      <Field
        label={f.label}
        hint={f.original.includes("{") ? "Conserva las palabras entre llaves, p. ej. {year}: se reemplazan solas." : undefined}
      >
        {long ? (
          <TextArea rows={Math.min(8, Math.ceil(f.original.length / 70) + 1)} value={shown} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <TextInput value={shown} onChange={(e) => onChange(e.target.value)} />
        )}
      </Field>
      {custom && (
        <button type="button" onClick={() => onChange(f.original)} className="mt-2 inline-flex items-center gap-1 text-xs text-white/40 underline hover:text-white">
          Restaurar texto original
        </button>
      )}
    </div>
  );
}
