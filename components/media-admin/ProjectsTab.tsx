"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Trash2, X } from "lucide-react";
import type { Project } from "@/lib/media/types";
import { deleteProject, saveProject } from "@/lib/media/admin-api";
import { useMedia } from "@/components/media/MediaDataProvider";
import { Button, Card, Field, PhotoPicker, TextArea, TextInput, useToast } from "./ui";
import { useSave } from "./useSave";

const empty = (): Project => ({
  id: "",
  title: "",
  description: "",
  date: new Date().toISOString().slice(0, 10),
  image: "",
});

export default function ProjectsTab() {
  const toast = useToast();
  const { projects } = useMedia();
  const { run, busy: saving } = useSave();
  const [form, setForm] = useState<Project>(empty());
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const editing = !!form.id;
  const list = projects;

  async function submit() {
    if (!form.title.trim()) return toast("Escribe el nombre del proyecto.", "error");
    const ok = await run(
      () => saveProject({ ...form, id: form.id || undefined }),
      editing ? "Proyecto actualizado" : "Proyecto agregado",
    );
    if (ok) setForm(empty());
  }

  async function remove(id: string) {
    setConfirmId(null);
    await run(() => deleteProject(id), "Proyecto eliminado");
    if (form.id === id) setForm(empty());
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[400px_1fr]">
      <Card
        title={editing ? "Editar proyecto" : "Agregar proyecto"}
        description="Los proyectos aparecen en una línea de tiempo en la página de Media."
        className="h-fit xl:sticky xl:top-6"
      >
        <div className="space-y-5">
          <Field label="Nombre del proyecto">
            <TextInput
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={120}
            />
          </Field>
          <Field label="Fecha">
            <TextInput
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
            />
          </Field>
          <Field label="Descripción">
            <TextArea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={900}
            />
          </Field>
          <PhotoPicker value={form.image} onChange={(image) => setForm({ ...form, image })} />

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
          {list.length} {list.length === 1 ? "proyecto" : "proyectos"}
        </p>
        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 p-12 text-center text-sm text-white/40">
            Todavía no has agregado proyectos.
          </div>
        ) : (
          <motion.ul layout className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <AnimatePresence initial={false}>
              {list.map((p) => (
                <motion.li
                  layout
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25 }}
                  className={`overflow-hidden rounded-xl border bg-[#111] ${
                    form.id === p.id ? "border-[#E11D2E]" : "border-white/10"
                  }`}
                >
                  <div className="h-36 bg-black">
                    {p.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.image} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="text-[11px] font-bold uppercase tracking-[2px] text-[#E11D2E]">
                      {p.date}
                    </p>
                    <p className="mt-1 truncate font-bold text-white">{p.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-white/45">{p.description}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        onClick={() => setForm(p)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Editar
                      </button>
                      {confirmId === p.id ? (
                        <Button variant="danger" className="px-3 py-2" onClick={() => remove(p.id)}>
                          Confirmar
                        </Button>
                      ) : (
                        <button
                          onClick={() => {
                            setConfirmId(p.id);
                            setTimeout(() => setConfirmId((c) => (c === p.id ? null : c)), 3500);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-white/60 transition-colors hover:bg-[#E11D2E]/20 hover:text-[#ff6b78]"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>
    </div>
  );
}
