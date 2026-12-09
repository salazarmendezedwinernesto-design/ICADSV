// Escritura del contenido y de los usuarios desde el panel. Las reglas de
// Firestore (firestore.rules) deciden quien puede escribir de verdad.

import { getDb } from "@/lib/firebase/client";
import { initializeApp, getApps, deleteApp } from "firebase/app";
import { PAGE_BY_ID, type PageId } from "./registry";
import { emptyPageDoc, normalizeLayout, normalizePageDoc, isStaticSrc, type PageDoc } from "./types";
import { primeImage, setPageDoc } from "./store";
import { RICH, isRich, sanitizeRich } from "./rich";
import {
  normalizeProfile,
  type Role,
  type UserProfile,
} from "@/lib/auth/access";

async function fs() {
  const [db, mod] = await Promise.all([getDb(), import("firebase/firestore")]);
  return { db, ...mod };
}

export async function readPageDoc(pageId: PageId): Promise<PageDoc> {
  const { db, doc, getDoc } = await fs();
  const snap = await getDoc(doc(db, "content", pageId));
  return snap.exists() ? normalizePageDoc(snap.data()) : emptyPageDoc();
}

export async function readImage(id: string): Promise<string> {
  const { db, doc, getDoc } = await fs();
  const snap = await getDoc(doc(db, "contentImages", id));
  const src = snap.exists() ? (snap.data() as { src?: string }).src : "";
  if (src) primeImage(id, src);
  return src ?? "";
}

// Lo que se guarda de una pagina. Las fotos son rutas del sitio ("/assets/...")
// o ids de la biblioteca; nunca fotos completas.
// El panel antiguo manda null en las fotos que no cambio; savePage las ignora.
export type PageContent = Pick<PageDoc, "texts" | "links" | "layout"> & {
  images: Record<string, string | null>;
  galleries: Record<string, string[] | null>;
};

const isImageRef = (v: unknown): v is string =>
  typeof v === "string" && v.length > 0 && v.length < 300 && !v.startsWith("data:");

export async function savePage(
  pageId: PageId,
  content: PageContent,
  email: string,
): Promise<PageDoc> {
  const { db, doc, setDoc, deleteDoc } = await fs();
  const page = PAGE_BY_ID[pageId];
  const previous = await readPageDoc(pageId);

  const texts: Record<string, string> = {};
  for (const [k, v] of Object.entries(content.texts)) {
    if (typeof v !== "string" || v.trim() === "") continue;
    const clean = isRich(v) ? RICH + sanitizeRich(v) : v;
    if (clean.length > 12000) throw new Error("Un texto es demasiado largo. Acórtalo un poco.");
    texts[k] = clean;
  }

  const links: Record<string, string> = {};
  const validLinks = new Set(page.links.map((l) => l.key));
  for (const [k, v] of Object.entries(content.links)) {
    if (!validLinks.has(k)) continue;
    const url = (v ?? "").trim().slice(0, 500);
    if (url && !/^(https?:\/\/|mailto:|tel:|\/(?![\/\\]))/i.test(url)) {
      throw new Error(`El enlace "${url}" debe empezar con https://`);
    }
    links[k] = url;
  }

  const images: Record<string, string> = {};
  const validImages = new Set(page.images.map((i) => i.key));
  for (const [k, v] of Object.entries(content.images)) {
    if (validImages.has(k) && isImageRef(v)) images[k] = v;
  }

  const galleries: Record<string, string[]> = {};
  const validGalleries = new Set(page.galleries.map((g) => g.key));
  for (const [k, list] of Object.entries(content.galleries)) {
    if (!validGalleries.has(k) || !Array.isArray(list)) continue;
    galleries[k] = list.filter(isImageRef).slice(0, 60);
  }

  // normalizeLayout limpia tipos y tamanos de las secciones agregadas.
  const layout = content.layout ? normalizeLayout(content.layout) : undefined;

  const next: PageDoc = {
    texts,
    images,
    galleries,
    links,
    updatedAt: Date.now(),
    updatedBy: email,
  };
  if (layout) next.layout = layout;
  await setDoc(doc(db, "content", pageId), next);

  // Limpieza: borra las fotos subidas directamente a esta pagina (version
  // anterior del panel) que ya no se usan. Las de la biblioteca nunca se borran aqui.
  const used = JSON.stringify(next);
  const before = [
    ...Object.values(previous.images),
    ...Object.values(previous.galleries).flat(),
  ].filter((id) => !isStaticSrc(id) && !id.startsWith("lib__"));
  for (const id of new Set(before)) {
    if (!used.includes(id)) await deleteDoc(doc(db, "contentImages", id)).catch(() => undefined);
  }

  setPageDoc(pageId, next);
  return next;
}

// ---------- Usuarios ----------

const emailKey = (email: string) => email.trim().toLowerCase();

export async function getProfile(email: string): Promise<UserProfile | null> {
  const { db, doc, getDoc } = await fs();
  const snap = await getDoc(doc(db, "users", emailKey(email)));
  return snap.exists() ? normalizeProfile(emailKey(email), snap.data()) : null;
}

// Primer ingreso de las cuentas "dueñas" listadas en firestore.rules: crea su
// perfil. Si las reglas no la reconocen, devuelve null.
export async function bootstrapOwner(email: string): Promise<UserProfile | null> {
  const { db, doc, setDoc } = await fs();
  const profile: UserProfile = {
    email: emailKey(email),
    name: "",
    role: "admin",
    pages: [],
    active: true,
    createdAt: Date.now(),
  };
  try {
    await setDoc(doc(db, "users", profile.email), profile);
    return profile;
  } catch {
    return null;
  }
}

export async function listProfiles(): Promise<UserProfile[]> {
  const { db, collection, getDocs } = await fs();
  const snap = await getDocs(collection(db, "users"));
  return snap.docs
    .map((d) => normalizeProfile(d.id, d.data()))
    .sort((a, b) => a.email.localeCompare(b.email));
}

export async function saveProfile(p: UserProfile): Promise<void> {
  const { db, doc, setDoc } = await fs();
  await setDoc(doc(db, "users", emailKey(p.email)), {
    email: emailKey(p.email),
    name: p.name.trim().slice(0, 80),
    role: p.role,
    pages: p.role === "ministry" ? p.pages : [],
    active: p.active,
    createdAt: p.createdAt || Date.now(),
  });
}

export async function removeProfile(email: string): Promise<void> {
  const { db, doc, deleteDoc } = await fs();
  await deleteDoc(doc(db, "users", emailKey(email)));
}

const firebaseConfigForSecondary = () =>
  // La misma configuracion publica de lib/firebase/client.ts
  ({
    apiKey: "AIzaSyDNRFevQWT4N9p2_HpQzBR-mU30_FHRlhY",
    authDomain: "icad-sv.firebaseapp.com",
    projectId: "icad-sv",
    appId: "1:362739919301:web:871eb09282ab6b0c0083ac",
  });

export interface NewUserInput {
  email: string;
  password: string;
  name: string;
  role: Role;
  pages: PageId[];
}

// Crea la cuenta de acceso (Firebase Auth) sin cerrar la sesion de quien la
// crea, usando una segunda conexion temporal, y luego guarda su perfil.
// Devuelve "existing" si el correo ya tenia cuenta (se le envia un correo para
// que elija su propia contraseña).
export async function createUser(input: NewUserInput): Promise<"created" | "existing"> {
  const email = emailKey(input.email);
  const authMod = await import("firebase/auth");
  const name = `signup-${Date.now()}`;
  const secondary = initializeApp(firebaseConfigForSecondary(), name);
  const secondaryAuth = authMod.getAuth(secondary);
  let result: "created" | "existing" = "created";
  try {
    try {
      await authMod.createUserWithEmailAndPassword(secondaryAuth, email, input.password);
    } catch (e) {
      if ((e as { code?: string }).code === "auth/email-already-in-use") {
        result = "existing";
        await authMod.sendPasswordResetEmail(secondaryAuth, email);
      } else {
        throw e;
      }
    }
    await saveProfile({
      email,
      name: input.name,
      role: input.role,
      pages: input.pages,
      active: true,
      createdAt: Date.now(),
    });
  } finally {
    await authMod.signOut(secondaryAuth).catch(() => undefined);
    if (getApps().some((a) => a.name === name)) await deleteApp(secondary).catch(() => undefined);
  }
  return result;
}

export async function sendReset(email: string): Promise<void> {
  const [{ getAuthClient }, authMod] = await Promise.all([
    import("@/lib/firebase/client"),
    import("firebase/auth"),
  ]);
  await authMod.sendPasswordResetEmail(await getAuthClient(), emailKey(email));
}
