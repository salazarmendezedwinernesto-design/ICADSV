"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Images, Link2, Loader2, LogOut, Save, Undo2 } from "lucide-react";
import { getAuthClient } from "@/lib/firebase/client";
import { getProfile, savePage } from "@/lib/content/admin-api";
import { allowedPages } from "@/lib/auth/access";
import { setEditState } from "@/lib/content/editState";
import { PAGE_BY_ID, pageOfPath, type PageId } from "@/lib/content/registry";
import { getPageDoc, refreshPage, setPageDoc, useContentVersion } from "@/lib/content/store";
import { emptyPageDoc, type PageDoc } from "@/lib/content/types";
import { friendlyError } from "@/components/media-admin/useSave";
import { ToastProvider } from "@/components/media-admin/ui";
import { EditContext, type EditApi } from "./editContext";
import { MediaPicker, type PickOptions, type PickResult } from "./MediaPicker";
import { GalleryManager } from "./GalleryManager";
import { LinksManager } from "./LinksManager";
import { FormatBar } from "./FormatBar";

export const EDIT_FLAG = "icad:edit";

type Phase = "off" | "checking" | "login" | "denied" | "on";

// Compara solo lo que realmente se guarda, sin importar el orden de las claves.
function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    return `{${Object.keys(o).sort().filter((k) => o[k] !== undefined).map((k) => `${JSON.stringify(k)}:${stable(o[k])}`).join(",")}}`;
  }
  return JSON.stringify(v);
}
const sig = (d: PageDoc) =>
  stable({ texts: d.texts, images: d.images, galleries: d.galleries, links: d.links, layout: d.layout });

// Activa el modo edicion en el sitio publico, pero solo para quien entro desde
// el panel (/admin) y tiene permiso. Para los visitantes no hace nada.
export function EditProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inAdmin = pathname.startsWith("/admin");
  const pageId = inAdmin ? null : pageOfPath(pathname);

  const [phase, setPhase] = useState<Phase>("off");
  const [email, setEmail] = useState("");
  const [allowed, setAllowed] = useState<PageId[]>([]);
  const [ready, setReady] = useState<PageId[]>([]);
  const [picker, setPicker] = useState<{ opts: PickOptions; resolve: (r: PickResult | null) => void } | null>(null);
  const [dialog, setDialog] = useState<"galleries" | "links" | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const base = useRef(new Map<PageId, PageDoc>());
  const readyRef = useRef<PageId[]>([]);
  const leaving = useRef(false);
  const [baseSigs, setBaseSigs] = useState<Partial<Record<PageId, string>>>({});
  const version = useContentVersion();

  // 1) Activacion: solo si se entro desde el panel en esta pestaña.
  useEffect(() => {
    if (inAdmin) return;
    let flag = false;
    try {
      flag = sessionStorage.getItem(EDIT_FLAG) === "1";
    } catch {
      /* sin sessionStorage */
    }
    if (!flag) return;
    let cancelled = false;
    let unsub: () => void = () => undefined;
    (async () => {
      const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      if (cancelled) return;
      setPhase("checking");
      unsub = mod.onAuthStateChanged(auth, async (u) => {
        if (!u?.email) return setPhase("login");
        try {
          const profile = await getProfile(u.email);
          if (cancelled) return;
          const pages = profile?.active ? allowedPages(profile) : [];
          if (!profile || pages.length === 0) return setPhase("denied");
          setEmail(u.email.toLowerCase());
          setAllowed(pages);
          setPhase("on");
        } catch {
          if (!cancelled) setPhase("denied");
        }
      });
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, [inAdmin]);

  // 2) Carga fresca del contenido de la pagina que se esta viendo (y del menu/pie).
  useEffect(() => {
    if (phase !== "on") return;
    const wanted = ([pageId, "general"] as (PageId | null)[]).filter(
      (p): p is PageId => !!p && allowed.includes(p) && !base.current.has(p),
    );
    wanted.forEach((p) => {
      base.current.set(p, emptyPageDoc()); // marca "en curso"
      refreshPage(p)
        .then((doc) => {
          base.current.set(p, doc);
          setBaseSigs((s) => ({ ...s, [p]: sig(doc) }));
          readyRef.current = [...readyRef.current, p];
          setReady(readyRef.current);
        })
        .catch(() => base.current.delete(p));
    });
  }, [phase, pageId, allowed]);

  // 3) Estado global y marca en <body>.
  useEffect(() => {
    const on = phase === "on" && !inAdmin;
    setEditState({ active: on, allowed: new Set(on ? ready : []) });
    document.body.classList.toggle("icad-edit", on);
    return () => document.body.classList.remove("icad-edit");
  }, [phase, ready, inAdmin]);

  const dirty = useMemo(
    () => ready.filter((p) => {
      const cur = getPageDoc(p);
      const b = baseSigs[p];
      return !!cur && !!b && sig(cur) !== b;
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [ready, baseSigs, version],
  );

  useEffect(() => {
    if (dirty.length === 0) return;
    const h = (e: BeforeUnloadEvent) => {
      if (!leaving.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty.length]);

  const update = useCallback((p: PageId, fn: (d: PageDoc) => PageDoc) => {
    if (!readyRef.current.includes(p)) return;
    setPageDoc(p, fn(getPageDoc(p) ?? emptyPageDoc()), false);
  }, []);

  const pickMedia = useCallback(
    (opts: PickOptions) => new Promise<PickResult | null>((resolve) => setPicker({ opts, resolve })),
    [],
  );

  // 4) Clic en una foto del sitio = cambiarla.
  useEffect(() => {
    if (phase !== "on" || inAdmin) return;
    const onClick = async (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest("[data-icad-ui]") || target.closest("[data-icad-text]")) return;
      const img = document
        .elementsFromPoint(e.clientX, e.clientY)
        .find((el): el is HTMLImageElement => el instanceof HTMLImageElement && (el.getAttribute("src") ?? "").includes("#icad="));
      if (!img) return;
      const interactive = target.closest("a,button");
      if (interactive && !interactive.contains(img)) return;
      const raw = (img.getAttribute("src") ?? "").split("#icad=")[1];
      if (!raw) return;
      let decoded = raw;
      try { decoded = decodeURIComponent(raw); } catch { /* ya viene limpio */ }
      const cut = decoded.indexOf("|");
      if (cut < 1) return;
      const pid = decoded.slice(0, cut);
      const slot = decoded.slice(cut + 1);
      e.preventDefault();
      e.stopPropagation();
      const r = await pickMedia({ kind: "image", allowReset: true, title: "Cambiar foto" });
      if (!r) return;
      update(pid as PageId, (d) => {
        const images = { ...d.images };
        if ("reset" in r) delete images[slot];
        else if (r.items[0]) images[slot] = r.items[0].id;
        return { ...d, images };
      });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [phase, inAdmin, pickMedia, update]);

  // Devuelve true si todo quedo guardado.
  async function save(): Promise<boolean> {
    setSaving(true);
    setMessage("");
    try {
      for (const p of dirty) {
        const d = getPageDoc(p);
        if (!d) continue;
        const next = await savePage(
          p,
          { texts: d.texts, images: d.images, galleries: d.galleries, links: d.links, layout: d.layout },
          email,
        );
        base.current.set(p, next);
        setBaseSigs((s) => ({ ...s, [p]: sig(next) }));
      }
      setMessage("Guardado ✓ Ya se ve en el sitio.");
      setTimeout(() => setMessage(""), 4000);
      return true;
    } catch (e) {
      setMessage(friendlyError(e));
      return false;
    } finally {
      setSaving(false);
    }
  }

  // "Terminar": guarda lo pendiente (si hay) y regresa al menu del panel.
  async function finish() {
    if (dirty.length > 0 && !(await save())) return;
    leaving.current = true;
    try { sessionStorage.removeItem(EDIT_FLAG); } catch { /* nada */ }
    window.location.assign("/admin/");
  }

  function discard() {
    if (!confirm("¿Descartar todos los cambios sin guardar?")) return;
    dirty.forEach((p) => {
      const b = base.current.get(p);
      if (b) setPageDoc(p, b, false);
    });
  }

  const api = useMemo<EditApi>(() => ({ email, pageId, update, pickMedia }), [email, pageId, update, pickMedia]);
  const canHere = !!pageId && ready.includes(pageId);
  const page = pageId ? PAGE_BY_ID[pageId] : null;
  const hasLinks = (!!pageId && (page?.links.length ?? 0) > 0 && canHere) || ready.includes("general");
  const btn = "inline-flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2.5 text-[11px] font-bold uppercase tracking-[1.5px] text-white transition-colors hover:bg-white/10 disabled:opacity-40";

  return (
    <EditContext.Provider value={api}>
      <ToastProvider>
        {children}

        {!inAdmin && phase !== "off" && (
          <div data-icad-ui className="fixed inset-x-0 bottom-0 z-2000 border-t border-white/10 bg-[#0A0A0A]/95 px-4 py-3 text-white backdrop-blur">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 text-sm">
                {phase === "checking" && <span className="flex items-center gap-2 text-white/70"><Loader2 className="h-4 w-4 animate-spin" /> Preparando el editor…</span>}
                {phase === "login" && <span className="text-white/80">Tu sesión terminó. <a className="font-bold underline" href="/admin/">Entra otra vez al panel</a>.</span>}
                {phase === "denied" && <span className="text-white/80">Tu cuenta no tiene permiso para editar.</span>}
                {phase === "on" && (
                  <>
                    <p className="truncate font-bold"><span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#2979D6]" />Editando{page ? `: ${page.label}` : ""}</p>
                    <p className="hidden truncate text-xs text-white/50 md:block">
                      {!pageId ? "Esta página no se puede editar." : !allowed.includes(pageId) ? "No tienes permiso para editar esta página." : !canHere ? "Cargando…" : "Haz clic en un texto para escribir y darle formato · Haz clic en una foto para cambiarla"}
                    </p>
                  </>
                )}
              </div>

              {phase === "on" && (
                <div className="flex flex-wrap items-center gap-2">
                  {canHere && (page?.galleries.length ?? 0) > 0 && (
                    <button type="button" className={btn} onClick={() => setDialog("galleries")}><Images className="h-4 w-4" /> Carruseles</button>
                  )}
                  {hasLinks && <button type="button" className={btn} onClick={() => setDialog("links")}><Link2 className="h-4 w-4" /> Enlaces</button>}
                  <button type="button" className={btn} onClick={discard} disabled={dirty.length === 0 || saving}><Undo2 className="h-4 w-4" /> Descartar</button>
                  <button type="button" className={btn} onClick={save} disabled={dirty.length === 0 || saving}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    Guardar
                  </button>
                  <button type="button" onClick={finish} disabled={saving}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2979D6] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[2px] text-white disabled:opacity-40">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogOut className="h-4 w-4" />}
                    {dirty.length > 0 ? "Guardar y salir" : "Volver al panel"}
                  </button>
                </div>
              )}
            </div>
            {message && <p className="mx-auto mt-2 max-w-7xl text-sm text-emerald-300">{message}</p>}
          </div>
        )}

        {phase === "on" && !inAdmin && <FormatBar />}
        {phase === "on" && dialog === "galleries" && pageId && <GalleryManager pageId={pageId} onClose={() => setDialog(null)} />}
        {phase === "on" && dialog === "links" && <LinksManager pageId={pageId ?? "general"} onClose={() => setDialog(null)} />}
        {picker && (
          <MediaPicker
            email={email}
            pageId={pageId ?? undefined}
            options={picker.opts}
            onClose={(r) => {
              picker.resolve(r);
              setPicker(null);
            }}
          />
        )}
      </ToastProvider>
    </EditContext.Provider>
  );
}
