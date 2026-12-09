"use client";

import { RotateCcw, X } from "lucide-react";
import type { LibraryItem } from "@/lib/content/library";
import MediaLibrary from "./MediaLibrary";

export interface PickOptions {
  kind: "image" | "video";
  multiple?: boolean;
  allowReset?: boolean; // muestra “Usar la foto original”
  title?: string;
}
export type PickResult = { reset: true } | { items: LibraryItem[] };

// Ventana para elegir (o subir) una foto o un video de la biblioteca.
export function MediaPicker({
  email,
  pageId,
  options,
  onClose,
}: {
  email: string;
  pageId?: string; // seccion que se esta editando: las subidas quedan asignadas a ella
  options: PickOptions;
  onClose: (r: PickResult | null) => void;
}) {
  return (
    <div data-icad-ui className="fixed inset-0 z-2100 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#111] shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <h2 className="text-lg font-extrabold text-white">
            {options.title ?? (options.kind === "image" ? "Elige una foto" : "Elige un video")}
          </h2>
          <div className="flex items-center gap-2">
            {options.allowReset && (
              <button type="button" onClick={() => onClose({ reset: true })}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-[1px] text-white/70 hover:bg-white/10 hover:text-white">
                <RotateCcw className="h-4 w-4" /> Usar la original
              </button>
            )}
            <button type="button" aria-label="Cerrar" onClick={() => onClose(null)} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="overflow-y-auto p-5">
          <MediaLibrary
            email={email}
            mode="pick"
            kind={options.kind}
            multiple={options.multiple}
            uploadPageId={pageId}
            onPick={(items) => onClose({ items })}
          />
        </div>
      </div>
    </div>
  );
}
