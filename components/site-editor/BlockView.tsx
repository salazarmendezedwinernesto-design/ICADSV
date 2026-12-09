"use client";

import { ImagePlus, Plus, Trash2, Video } from "lucide-react";
import { useImageSrc } from "@/lib/content/hooks";
import type { Block, BlockBg } from "@/lib/content/types";
import {
  facebookEmbedUrl,
  isFacebookVideoUrl,
  normalizeHttpUrl,
  parseYouTubeId,
  youtubeEmbedUrl,
} from "@/lib/media/video";
import { Editable } from "./Editable";
import { RichText } from "./RichText";
import { useEditApi } from "./editContext";

const BG: Record<BlockBg, string> = {
  light: "bg-white text-slate-900",
  gray: "bg-slate-100 text-slate-900",
  dark: "bg-slate-900 text-white",
};

export type BlockPatch = Partial<Block>;

function Title({ block, edit }: { block: Block & { title: string }; edit: EditProps | null }) {
  if (edit) {
    return (
      <Editable
        as="h2"
        value={block.title}
        onChange={(v) => edit.onChange({ title: v } as BlockPatch)}
        placeholder="Título"
        className="block text-3xl font-extrabold tracking-tight md:text-4xl"
      />
    );
  }
  return block.title ? (
    <RichText as="h2" value={block.title} className="text-3xl font-extrabold tracking-tight md:text-4xl" />
  ) : null;
}

function Body({ value, edit, className = "" }: { value: string; edit: EditProps | null; className?: string }) {
  const cls = `block text-lg leading-relaxed opacity-80 ${className}`;
  if (edit) {
    return (
      <Editable as="div" multiline value={value} onChange={(v) => edit.onChange({ body: v } as BlockPatch)} placeholder="Escribe tu texto… (Enter = párrafo nuevo)" className={cls} />
    );
  }
  return value ? <RichText as="div" value={value} className={cls} plainClassName="whitespace-pre-line" /> : null;
}

function Photo({ entry, alt, editable, onClick, className = "" }: { entry: string; alt: string; editable: boolean; onClick?: () => void; className?: string }) {
  const src = useImageSrc(entry);
  if (!src && !editable) return null;
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-slate-200/60 ${className}`}
      onClick={editable ? onClick : undefined}
      role={editable ? "button" : undefined}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-500">
          <ImagePlus className="h-8 w-8" />
          <span className="text-sm font-semibold">Haz clic para elegir una foto</span>
        </div>
      )}
      {editable && src && (
        <span data-icad-ui className="absolute bottom-3 right-3 flex items-center gap-2 rounded-full bg-black/75 px-3 py-2 text-xs font-bold text-white">
          <ImagePlus className="h-4 w-4" /> Cambiar
        </span>
      )}
    </div>
  );
}

export function VideoEmbed({ url, className = "" }: { url: string; className?: string }) {
  const clean = normalizeHttpUrl(url);
  const yt = parseYouTubeId(clean);
  const box = `aspect-video w-full overflow-hidden rounded-2xl bg-black ${className}`;
  if (yt) {
    return (
      <div className={box}>
        <iframe src={youtubeEmbedUrl(yt)} title="Video" className="h-full w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      </div>
    );
  }
  if (clean && isFacebookVideoUrl(clean)) {
    return (
      <div className={box}>
        <iframe src={facebookEmbedUrl(clean)} title="Video" className="h-full w-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      </div>
    );
  }
  if (clean) {
    return (
      <div className={box}>
        <video src={clean} controls preload="metadata" className="h-full w-full" />
      </div>
    );
  }
  return null;
}

export interface EditProps {
  onChange: (patch: BlockPatch) => void;
}

function Toggle<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-bold uppercase tracking-wider text-white/50">{label}</span>
      <div className="flex rounded-full bg-white/10 p-0.5">
        {options.map(([v, text]) => (
          <button key={v} type="button" onClick={() => onChange(v)}
            className={`rounded-full px-3 py-1 text-xs font-bold ${value === v ? "bg-[#2979D6] text-white" : "text-white/70 hover:text-white"}`}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

function Settings({ block, edit }: { block: Block; edit: EditProps }) {
  return (
    <div data-icad-ui className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#111] px-4 py-2.5">
      {block.type !== "spacer" && (
        <Toggle label="Fondo" value={block.bg} options={[["light", "Claro"], ["gray", "Gris"], ["dark", "Oscuro"]]} onChange={(bg) => edit.onChange({ bg } as BlockPatch)} />
      )}
      {block.type === "text" && (
        <Toggle label="Texto" value={block.align} options={[["left", "Izquierda"], ["center", "Centro"]]} onChange={(align) => edit.onChange({ align })} />
      )}
      {block.type === "textImage" && (
        <Toggle label="Foto a la" value={block.side} options={[["left", "Izquierda"], ["right", "Derecha"]]} onChange={(side) => edit.onChange({ side })} />
      )}
      {block.type === "spacer" && (
        <Toggle label="Alto" value={String(block.height)} options={[["24", "Poco"], ["48", "Medio"], ["96", "Mucho"], ["160", "Enorme"]]} onChange={(h) => edit.onChange({ height: Number(h) })} />
      )}
    </div>
  );
}

export function BlockView({ block, edit }: { block: Block; edit: EditProps | null }) {
  const api = useEditApi();

  async function pickPhoto(multiple: boolean) {
    const r = await api?.pickMedia({ kind: "image", multiple });
    return r && "items" in r ? r.items : null;
  }

  if (block.type === "spacer") {
    return (
      <div>
        {edit && <Settings block={block} edit={edit} />}
        <div style={{ height: block.height }} className={edit ? "mx-6 rounded-lg border-2 border-dashed border-slate-300 text-center text-xs font-semibold leading-none text-slate-400" : ""}>
          {edit && <span className="inline-block pt-2">Espacio en blanco</span>}
        </div>
      </div>
    );
  }

  const inner = (() => {
    switch (block.type) {
      case "text":
        return (
          <div className={`mx-auto max-w-3xl space-y-4 ${block.align === "center" ? "text-center" : ""}`}>
            <Title block={block} edit={edit} />
            <Body value={block.body} edit={edit} />
          </div>
        );
      case "textImage": {
        const photo = (
          <Photo
            entry={block.image}
            alt={block.title}
            editable={!!edit}
            className="aspect-4/3 w-full"
            onClick={async () => {
              const items = await pickPhoto(false);
              if (items?.[0]) edit?.onChange({ image: items[0].id });
            }}
          />
        );
        const hasPhoto = !!block.image || !!edit;
        return (
          <div className={`mx-auto grid max-w-6xl items-center gap-10 ${hasPhoto ? "md:grid-cols-2" : ""}`}>
            <div className={`space-y-4 ${block.side === "left" && hasPhoto ? "md:order-2" : ""}`}>
              <Title block={block} edit={edit} />
              <Body value={block.body} edit={edit} />
            </div>
            {hasPhoto && <div className={block.side === "left" ? "md:order-1" : ""}>{photo}</div>}
          </div>
        );
      }
      case "gallery":
        return (
          <div className="mx-auto max-w-6xl space-y-8">
            <div className="text-center"><Title block={block} edit={edit} /></div>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {block.images.map((img, i) => (
                <div key={`${img}-${i}`} className="group relative">
                  <Photo entry={img} alt={`${block.title} ${i + 1}`} editable={false} className="aspect-4/3 w-full" />
                  {edit && (
                    <button type="button" data-icad-ui aria-label="Quitar foto"
                      onClick={() => edit.onChange({ images: block.images.filter((_, k) => k !== i) } as BlockPatch)}
                      className="absolute right-2 top-2 rounded-full bg-black/75 p-2 text-[#ff8f99] hover:bg-[#D92D3F] hover:text-white">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              {edit && (
                <button type="button" data-icad-ui
                  onClick={async () => {
                    const items = await pickPhoto(true);
                    if (items?.length) edit.onChange({ images: [...block.images, ...items.map((x) => x.id)] } as BlockPatch);
                  }}
                  className="flex aspect-4/3 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-400 text-slate-500 hover:border-[#2979D6] hover:text-[#2979D6]">
                  <Plus className="h-8 w-8" />
                  <span className="text-sm font-semibold">Agregar fotos</span>
                </button>
              )}
            </div>
          </div>
        );
      case "video":
        return (
          <div className="mx-auto max-w-4xl space-y-6">
            <div className="text-center"><Title block={block} edit={edit} /></div>
            <VideoEmbed url={block.url} />
            {edit && (
              <div className="text-center" data-icad-ui>
                <button type="button"
                  onClick={async () => {
                    const r = await api?.pickMedia({ kind: "video" });
                    if (r && "items" in r && r.items[0]) edit.onChange({ url: r.items[0].url } as BlockPatch);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2979D6] px-5 py-3 text-xs font-bold uppercase tracking-[2px] text-white">
                  <Video className="h-4 w-4" /> {block.url ? "Cambiar video" : "Elegir video"}
                </button>
              </div>
            )}
          </div>
        );
      case "cta": {
        const href = normalizeHttpUrl(block.buttonUrl) || (block.buttonUrl.startsWith("/") ? block.buttonUrl : "");
        return (
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            <Title block={block} edit={edit} />
            <Body value={block.body} edit={edit} />
            {edit ? (
              <div className="space-y-3">
                <Editable rich={false} value={block.buttonText} placeholder="Texto del botón" onChange={(v) => edit.onChange({ buttonText: v } as BlockPatch)}
                  className="inline-block rounded-full bg-[#2979D6] px-8 py-3 text-sm font-bold uppercase tracking-[2px] text-white" />
                <div data-icad-ui className="mx-auto max-w-md">
                  <input value={block.buttonUrl} onChange={(e) => edit.onChange({ buttonUrl: e.target.value } as BlockPatch)}
                    placeholder="Enlace del botón (https://…)" className="w-full rounded-lg border border-white/20 bg-black/40 px-4 py-2.5 text-sm text-white placeholder:text-white/40" />
                </div>
              </div>
            ) : (
              block.buttonText && href && (
                <a href={href} target={href.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer"
                  className="inline-block rounded-full bg-[#2979D6] px-8 py-3 text-sm font-bold uppercase tracking-[2px] text-white transition-opacity hover:opacity-90">
                  {block.buttonText}
                </a>
              )
            )}
          </div>
        );
      }
    }
  })();

  return (
    <div>
      {edit && <Settings block={block} edit={edit} />}
      <section className={`px-6 py-14 md:py-20 ${BG[block.bg]}`}>{inner}</section>
    </div>
  );
}
