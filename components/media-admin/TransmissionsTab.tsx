"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Trash2, X } from "lucide-react";
import type { Platform, Transmission } from "@/lib/media/types";
import { deleteTransmission, saveTransmission } from "@/lib/media/admin-api";
import { useMedia } from "@/components/media/MediaDataProvider";
import { normalizeHttpUrl, parseYouTubeId, youtubeThumb } from "@/lib/media/video";
import { Button, Card, Field, SelectInput, TextInput, useToast } from "./ui";
import { useSave } from "./useSave";

// Programas sugeridos la primera vez; luego se ofrecen los que ya escribiste.
const DEFAULT_PROGRAMS = ["Culto General", "Conectados con Dios"];

const today = () => new Date().toISOString().slice(0, 10);

const empty = (): Transmission => ({
  id: "",
  title: "",
  date: today(),
  program: "",
  platform: "youtube",
  url: "",
});

export default function TransmissionsTab() {
  const toast = useToast();
  const { transmissions } = useMedia();
  const { run, busy: saving } = useSave();
  const [form, setForm] = useState<Transmission>(empty());
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const editing = !!form.id;

  const list = transmissions;
  const programs = Array.from(
    new Set([...transmissions.map((t) => t.program).filter(Boolean), ...DEFAULT_PROGRAMS]),
  );

  async function submit() {
    if (!form.title.trim()) return toast("Escribe un título.", "error");
    if (!normalizeHttpUrl(form.url)) return toast("El enlace no es válido.", "error");

    const ok = await run(
      () =>
        saveTransmission({
          ...form,
          id: form.id || undefined,
          url: normalizeHttpUrl(form.url),
        }),
      editing ? "Transmisión actualizada" : "Transmisión agregada",
    );
    if (ok) setForm(empty());
  }

  async function remove(id: string) {
    setConfirmId(null);
    await run(() => deleteTransmission(id), "Transmisión eliminada");
    if (form.id === id) setForm(empty());
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[400px_1fr]">
      <Card
        title={editing ? "Editar transmisión" : "Agregar transmisión"}
        description="Estas transmisiones aparecen en el archivo de la página de Media."
        className="h-fit xl:sticky xl:top-6"
      >
        <div className="space-y-5">
          <Field label="Título">
            <TextInput
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={140}
              placeholder="Culto general, 30 de noviembre"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Fecha">
              <TextInput
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Field>
            <Field label="Plataforma">
              <SelectInput
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value as Platform })}
              >
                <option value="youtube">YouTube</option>
                <option value="facebook">Facebook</option>
              </SelectInput>
            </Field>
          </div>
          <Field
            label="Programa"
            hint="Escribe el nombre del programa. Si es uno nuevo, se agrega solo y aparecerá como filtro en la página."
          >
            <TextInput
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
              maxLength={80}
              list="programas-lista"
              placeholder="Culto General"
            />
            <datalist id="programas-lista">
              {programs.map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </Field>
          {programs.length > 0 && (
            <div className="-mt-2 flex flex-wrap gap-2">
              {programs.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setForm({ ...form, program: p })}
                  className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                    form.program === p
                      ? "border-[#E11D2E] bg-[#E11D2E] text-white"
                      : "border-white/15 text-white/60 hover:border-white/40 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
          <Field label="Enlace del video">
            <TextInput
              value={form.url}
              onChange={(e) => setForm({ ...form, url: e.target.value })}
              placeholder="https://..."
              inputMode="url"
            />
          </Field>

          <div className="flex gap-3 pt-1">
            <Button onClick={submit} loading={saving} className="flex-1">
              {editing ? "Guardar cambios" : "Agregar"}
            </Button>
            {editing && (
              <Button variant="ghost" onClick={() => setForm(empty())}>
                <X className="h-4 w-4" /> Cancelar
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div>
        <p className="mb-4 text-sm text-white/50">
          {list.length} {list.length === 1 ? "transmisión" : "transmisiones"}
        </p>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-sm text-white/40">
            Todavía no has agregado transmisiones.
          </div>
        ) : (
          <motion.ul layout className="space-y-3">
            <AnimatePresence initial={false}>
              {list.map((t) => {
                const id = t.platform === "youtube" ? parseYouTubeId(t.url) : null;
                return (
                  <motion.li
                    layout
                    key={t.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.25 }}
                    className={`flex items-center gap-4 rounded-xl border bg-[#111] p-3 transition-colors ${
                      form.id === t.id ? "border-[#E11D2E]" : "border-white/10"
                    }`}
                  >
                    <div className="h-16 w-28 shrink-0 overflow-hidden rounded-lg bg-black">
                      {id ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={youtubeThumb(id)} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-[10px] font-bold uppercase tracking-[2px] text-white/30">
                          Facebook
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-white">{t.title}</p>
                      <p className="mt-1 text-xs text-white/45">
                        {t.date} · {t.program || "Sin programa"} ·{" "}
                        {t.platform === "youtube" ? "YouTube" : "Facebook"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        onClick={() => setForm(t)}
                        aria-label="Editar"
                        className="rounded-lg p-2 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      {confirmId === t.id ? (
                        <Button variant="danger" className="px-3 py-2" onClick={() => remove(t.id)}>
                          Confirmar
                        </Button>
                      ) : (
                        <button
                          onClick={() => {
                            setConfirmId(t.id);
                            setTimeout(() => setConfirmId((c) => (c === t.id ? null : c)), 3500);
                          }}
                          aria-label="Eliminar"
                          className="rounded-lg p-2 text-white/50 transition-colors hover:bg-[#E11D2E]/20 hover:text-[#ff6b78]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </div>
  );
}
