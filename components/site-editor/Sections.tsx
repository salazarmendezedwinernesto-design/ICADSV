"use client";

import { Fragment, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Trash2, X } from "lucide-react";
import { usePageDoc } from "@/lib/content/hooks";
import { useEditState } from "@/lib/content/editState";
import {
  BLOCK_HELP,
  BLOCK_LABEL,
  insertBlock,
  moveItem,
  newBlock,
  resolveLayout,
} from "@/lib/content/layout";
import type { PageId } from "@/lib/content/registry";
import type { Block, BlockType, LayoutItem } from "@/lib/content/types";
import { BlockView, type BlockPatch } from "./BlockView";
import { useEditApi } from "./editContext";

export interface BuiltinSection {
  key: string;
  label: string;
  node: ReactNode;
}

const TYPES: BlockType[] = ["text", "textImage", "gallery", "video", "cta", "spacer"];

function AddMenu({ onAdd, onClose }: { onAdd: (t: BlockType) => void; onClose: () => void }) {
  return (
    <div data-icad-ui className="fixed inset-0 z-2100 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#111] p-5 text-white shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">¿Qué quieres agregar?</h2>
          <button type="button" aria-label="Cerrar" onClick={onClose} className="rounded-lg p-2 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => onAdd(t)}
              className="rounded-xl border border-white/10 p-4 text-left transition-colors hover:border-[#2979D6] hover:bg-[#2979D6]/10">
              <p className="text-sm font-bold">{BLOCK_LABEL[t]}</p>
              <p className="mt-1 text-xs text-white/50">{BLOCK_HELP[t]}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AddBar({ onClick }: { onClick: () => void }) {
  return (
    <div data-icad-ui className="relative z-30 flex h-9 items-center justify-center bg-neutral-950/5">
      <div className="absolute inset-x-6 top-1/2 border-t border-dashed border-neutral-400/60" />
      <button type="button" onClick={onClick}
        className="relative flex items-center gap-1.5 rounded-full bg-[#2979D6] px-4 py-1.5 text-[11px] font-bold uppercase tracking-[1.5px] text-white shadow-lg hover:scale-105">
        <Plus className="h-3.5 w-3.5" /> Agregar sección
      </button>
    </div>
  );
}

function CtlButton({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className={`rounded-md p-2 text-white disabled:opacity-30 ${danger ? "hover:bg-[#D92D3F]" : "hover:bg-white/20"}`}>
      {children}
    </button>
  );
}

// Dibuja las secciones de una pagina. Para visitantes: el orden guardado, sin
// las ocultas. Para quien edita: cada seccion se puede mover, ocultar o borrar,
// y entre ellas se pueden agregar secciones nuevas.
export function Sections({
  pageId,
  sections,
  before,
  as: Tag = "main",
  className,
}: {
  pageId: PageId;
  sections: BuiltinSection[];
  before?: ReactNode; // partes fijas (p. ej. un encabezado propio de la pagina)
  as?: "main" | "div";
  className?: string;
}) {
  const doc = usePageDoc(pageId);
  const edit = useEditState();
  const api = useEditApi();
  const [adding, setAdding] = useState<number | null>(null);

  const items = resolveLayout(doc?.layout, sections);
  const editing = !!api && edit.active && edit.allowed.has(pageId);
  const byKey = new Map(sections.map((s) => [s.key, s]));

  if (!editing) {
    return (
      <Tag className={className}>
        {before}
        {items.map((it) => {
          if (it.kind === "custom") return <BlockView key={it.id} block={it.block} edit={null} />;
          if (it.hidden) return null;
          return <Fragment key={it.id}>{byKey.get(it.key)?.node}</Fragment>;
        })}
      </Tag>
    );
  }

  const apply = (fn: (cur: LayoutItem[]) => LayoutItem[]) =>
    api.update(pageId, (d) => ({ ...d, layout: fn(resolveLayout(d.layout, sections)) }));

  const patchBlock = (id: string, patch: BlockPatch) =>
    apply((cur) =>
      cur.map((x) =>
        x.id === id && x.kind === "custom" ? { ...x, block: { ...x.block, ...patch } as Block } : x,
      ),
    );

  return (
    <Tag className={className}>
      {before}
      <AddBar onClick={() => setAdding(0)} />
      {items.map((it, i) => {
        const label = it.kind === "builtin" ? byKey.get(it.key)?.label ?? it.key : BLOCK_LABEL[it.block.type];
        const hidden = it.kind === "builtin" && it.hidden;
        return (
          <Fragment key={it.id}>
            {hidden ? (
              <div data-icad-ui className="flex items-center justify-between gap-3 bg-neutral-200 px-6 py-3 text-sm text-neutral-700">
                <span><b>{label}</b> · sección oculta (los visitantes no la ven)</span>
                <button type="button" onClick={() => apply((cur) => cur.map((x) => (x.id === it.id && x.kind === "builtin" ? { ...x, hidden: false } : x)))}
                  className="flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
                  <Eye className="h-4 w-4" /> Mostrar
                </button>
              </div>
            ) : (
              <div className="group relative ring-2 ring-inset ring-transparent transition-shadow hover:ring-[#2979D6]/60">
                <div data-icad-ui className="absolute right-3 top-3 z-60 flex items-center gap-0.5 rounded-lg bg-[#111]/95 p-1 opacity-100 shadow-xl md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100">
                  <span className="px-2 text-[11px] font-bold uppercase tracking-wider text-white/60">{label}</span>
                  <CtlButton label="Subir sección" disabled={i === 0} onClick={() => apply((cur) => moveItem(cur, it.id, -1))}><ArrowUp className="h-4 w-4" /></CtlButton>
                  <CtlButton label="Bajar sección" disabled={i === items.length - 1} onClick={() => apply((cur) => moveItem(cur, it.id, 1))}><ArrowDown className="h-4 w-4" /></CtlButton>
                  {it.kind === "builtin" ? (
                    <CtlButton label="Ocultar sección" onClick={() => apply((cur) => cur.map((x) => (x.id === it.id && x.kind === "builtin" ? { ...x, hidden: true } : x)))}><EyeOff className="h-4 w-4" /></CtlButton>
                  ) : (
                    <CtlButton danger label="Borrar sección" onClick={() => confirm("¿Borrar esta sección?") && apply((cur) => cur.filter((x) => x.id !== it.id))}><Trash2 className="h-4 w-4" /></CtlButton>
                  )}
                </div>
                {it.kind === "builtin" ? (
                  byKey.get(it.key)?.node
                ) : (
                  <BlockView block={it.block} edit={{ onChange: (patch) => patchBlock(it.id, patch) }} />
                )}
              </div>
            )}
            <AddBar onClick={() => setAdding(i + 1)} />
          </Fragment>
        );
      })}
      {adding !== null && (
        <AddMenu
          onClose={() => setAdding(null)}
          onAdd={(t) => {
            const at = adding;
            setAdding(null);
            apply((cur) => insertBlock(cur, at, newBlock(t)));
          }}
        />
      )}
    </Tag>
  );
}
