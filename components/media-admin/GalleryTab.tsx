"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { compressImage } from "@/lib/media/image";
import {
  addGalleryPhoto,
  deleteGalleryPhoto,
  updateGalleryCaption,
} from "@/lib/media/admin-api";
import { useMedia } from "@/components/media/MediaDataProvider";
import { Card, TextInput, useToast } from "./ui";
import { friendlyError, useSave } from "./useSave";

export default function GalleryTab() {
  const toast = useToast();
  const { gallery } = useMedia();
  const { run } = useSave();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [captions, setCaptions] = useState<Record<string, string>>({});

  async function handleFiles(files: FileList | File[]) {
    const arr = Array.from(files);
    if (!arr.length) return;
    setBusy(true);
    let ok = 0;
    for (const file of arr) {
      try {
        await addGalleryPhoto(await compressImage(file));
        ok++;
      } catch (e) {
        toast(`${file.name}: ${friendlyError(e)}`, "error");
      }
    }
    if (ok) toast(ok === 1 ? "Foto agregada" : `${ok} fotos agregadas`, "ok");
    setBusy(false);
  }

  async function saveCaption(id: string) {
    const value = captions[id];
    const current = gallery.find((p) => p.id === id);
    if (value === undefined || !current || current.caption === value) return;
    await run(() => updateGalleryCaption(id, value), "Descripción guardada");
  }

  return (
    <div className="space-y-6">
      <Card
        title="Galería de fotos"
        description="Sube las fotos del equipo y de los eventos. Se reducen automáticamente antes de guardarse y aparecen en la sección Media en acción."
      >
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-12 text-center transition-all ${
            dragging
              ? "border-[#2979D6] bg-[#2979D6]/10"
              : "border-white/20 bg-black/30 hover:border-[#2979D6]"
          }`}
        >
          {busy ? (
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          ) : (
            <ImagePlus className="h-8 w-8 text-white/50" />
          )}
          <p className="text-sm font-semibold text-white">
            {busy ? "Subiendo fotos..." : "Arrastra tus fotos aquí o toca para elegirlas"}
          </p>
          <p className="text-xs text-white/40">JPG, PNG o WebP</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </Card>

      <p className="text-sm text-white/50">
        {gallery.length} {gallery.length === 1 ? "foto" : "fotos"}
      </p>

      {gallery.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-sm text-white/40">
          La galería está vacía. La sección no se muestra en la página hasta que subas fotos.
        </div>
      ) : (
        <motion.ul layout className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence initial={false}>
            {gallery.map((p) => (
              <motion.li
                layout
                key={p.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#111]"
              >
                <div className="relative aspect-4/3 bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt="" className="h-full w-full object-cover" />
                  <button
                    onClick={() => run(() => deleteGalleryPhoto(p.id), "Foto eliminada")}
                    aria-label="Eliminar foto"
                    className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-white opacity-0 backdrop-blur transition-all hover:bg-[#D92D3F] group-hover:opacity-100 focus:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="p-3">
                  <TextInput
                    value={captions[p.id] ?? p.caption}
                    onChange={(e) => setCaptions({ ...captions, [p.id]: e.target.value })}
                    onBlur={() => saveCaption(p.id)}
                    maxLength={140}
                    placeholder="Descripción (opcional)"
                    className="py-2 text-xs"
                  />
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      )}
    </div>
  );
}
