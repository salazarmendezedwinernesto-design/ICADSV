// Roles y permisos del panel.
//   admin / pastor : acceso a todo y administran usuarios.
//   ministry       : solo las paginas que tenga marcadas en "pages".
// Los permisos reales los aplican las reglas de Firestore (firestore.rules);
// esto solo decide que ve cada persona en el panel.

import { PAGES, isPageId, type PageId } from "@/lib/content/registry";

export type Role = "admin" | "pastor" | "ministry";

export interface UserProfile {
  email: string; // en minusculas; tambien es el id del documento users/{email}
  name: string;
  role: Role;
  pages: PageId[]; // solo se usa con role "ministry"
  active: boolean;
  createdAt: number;
}

export const ROLE_LABEL: Record<Role, string> = {
  admin: "Administrador",
  pastor: "Pastor",
  ministry: "Encargado de ministerio",
};

export const isFullAccess = (p: Pick<UserProfile, "role" | "active">) =>
  p.active && (p.role === "admin" || p.role === "pastor");

export function allowedPages(p: UserProfile): PageId[] {
  if (!p.active) return [];
  if (isFullAccess(p)) return PAGES.map((x) => x.id);
  return PAGES.filter((x) => p.pages.includes(x.id)).map((x) => x.id);
}

export function normalizeProfile(email: string, raw: unknown): UserProfile {
  const r = (raw ?? {}) as Partial<UserProfile>;
  const role: Role =
    r.role === "admin" || r.role === "pastor" ? r.role : "ministry";
  return {
    email: email.toLowerCase(),
    name: typeof r.name === "string" ? r.name : "",
    role,
    pages: Array.isArray(r.pages) ? r.pages.filter(isPageId) : [],
    active: r.active !== false,
    createdAt: typeof r.createdAt === "number" ? r.createdAt : 0,
  };
}
