// Escritura en Firestore desde el panel. Las reglas de seguridad
// (firestore.rules) son las que realmente deciden quien puede escribir.

import { getDb } from "@/lib/firebase/client";
import type { Channels, LiveConfig, Platform } from "./types";
import { normalizeHttpUrl } from "./video";

const text = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

const dateOrToday = (v: unknown) =>
  typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)
    ? v
    : new Date().toISOString().slice(0, 10);

async function fs() {
  const [db, mod] = await Promise.all([getDb(), import("firebase/firestore")]);
  return { db, ...mod };
}

export async function saveLive(live: LiveConfig, previous?: LiveConfig) {
  const { db, doc, setDoc } = await fs();
  const turningOn = live.isLive && !previous?.isLive;
  const data: LiveConfig = {
    isLive: live.isLive === true,
    title: text(live.title, 120),
    youtubeUrl: normalizeHttpUrl(text(live.youtubeUrl, 500)),
    facebookUrl: normalizeHttpUrl(text(live.facebookUrl, 500)),
    primary: live.primary === "facebook" ? "facebook" : "youtube",
    showInSchedule: live.showInSchedule !== false,
    liveSince: live.isLive ? (turningOn ? Date.now() : live.liveSince || Date.now()) : 0,
    updatedAt: Date.now(),
  };
  await setDoc(doc(db, "media", "live"), data);
}

export async function saveChannels(channels: Channels) {
  const { db, doc, setDoc } = await fs();
  await setDoc(doc(db, "media", "channels"), {
    youtubeChannelUrl: normalizeHttpUrl(text(channels.youtubeChannelUrl, 300)),
    facebookPageUrl: normalizeHttpUrl(text(channels.facebookPageUrl, 300)),
  });
}

export interface TransmissionInput {
  id?: string;
  title: string;
  date: string;
  program: string;
  platform: Platform;
  url: string;
}

export async function saveTransmission(t: TransmissionInput) {
  const { db, doc, collection, setDoc, addDoc } = await fs();
  const data = {
    title: text(t.title, 140),
    date: dateOrToday(t.date),
    program: text(t.program, 80),
    platform: t.platform === "facebook" ? "facebook" : "youtube",
    url: normalizeHttpUrl(text(t.url, 500)),
  };
  // Un programa nuevo siempre lleva nombre; las que ya existian sin programa se pueden seguir editando.
  if (!data.program && !t.id) throw new Error("Escribe el nombre del programa.");
  if (!data.title || !data.url) throw new Error("Falta el titulo o el enlace.");
  if (t.id) await setDoc(doc(db, "transmissions", t.id), data);
  else await addDoc(collection(db, "transmissions"), data);
}

// ---------- Lista de programas (para corregir o borrar nombres) ----------

// Guarda la lista de programas que se ofrece al agregar una transmision.
export async function savePrograms(names: string[]) {
  const { db, doc, setDoc } = await fs();
  const clean = Array.from(new Set(names.map((n) => text(n, 80)).filter(Boolean)));
  await setDoc(doc(db, "media", "programs"), { names: clean, updatedAt: Date.now() });
}

// Cambia el programa de todas las transmisiones que tienen oldName.
async function reassignProgram(oldName: string, newName: string) {
  const { db, collection, query, where, getDocs, writeBatch } = await fs();
  const snap = await getDocs(query(collection(db, "transmissions"), where("program", "==", oldName)));
  let batch = writeBatch(db);
  let n = 0;
  for (const d of snap.docs) {
    batch.update(d.ref, { program: newName });
    if (++n % 400 === 0) {
      await batch.commit();
      batch = writeBatch(db);
    }
  }
  await batch.commit();
}

// Corrige el nombre de un programa en todas sus transmisiones y en la lista.
export async function renameProgram(oldName: string, newName: string, names: string[]) {
  const to = text(newName, 80);
  if (!to) throw new Error("Escribe el nombre del programa.");
  await reassignProgram(oldName, to);
  await savePrograms(names.map((n) => (n === oldName ? to : n)));
}

// Quita un programa de la lista; sus transmisiones quedan "Sin programa".
export async function removeProgram(name: string, names: string[]) {
  await reassignProgram(name, "");
  await savePrograms(names.filter((n) => n !== name));
}

export async function deleteTransmission(id: string) {
  const { db, doc, deleteDoc } = await fs();
  await deleteDoc(doc(db, "transmissions", id));
}

export interface ProjectInput {
  id?: string;
  title: string;
  description: string;
  date: string;
  image: string;
}

export async function saveProject(p: ProjectInput) {
  const { db, doc, collection, setDoc, addDoc } = await fs();
  const data = {
    title: text(p.title, 120),
    description: text(p.description, 900),
    date: dateOrToday(p.date),
    image: p.image.startsWith("data:image/") && p.image.length < 700_000 ? p.image : "",
  };
  if (!data.title) throw new Error("Falta el nombre del proyecto.");
  if (p.id) await setDoc(doc(db, "projects", p.id), data);
  else await addDoc(collection(db, "projects"), data);
}

export async function deleteProject(id: string) {
  const { db, doc, deleteDoc } = await fs();
  await deleteDoc(doc(db, "projects", id));
}

export async function addGalleryPhoto(src: string) {
  const { db, collection, addDoc } = await fs();
  if (!src.startsWith("data:image/") || src.length > 700_000) {
    throw new Error("La foto no es valida.");
  }
  await addDoc(collection(db, "gallery"), {
    src,
    caption: "",
    createdAt: Date.now(),
  });
}

export async function updateGalleryCaption(id: string, caption: string) {
  const { db, doc, updateDoc } = await fs();
  await updateDoc(doc(db, "gallery", id), { caption: text(caption, 140) });
}

export async function deleteGalleryPhoto(id: string) {
  const { db, doc, deleteDoc } = await fs();
  await deleteDoc(doc(db, "gallery", id));
}
