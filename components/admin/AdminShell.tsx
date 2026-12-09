"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Images, LogOut, Pencil, Radio, Users } from "lucide-react";
import { PAGES, PAGE_BY_ID, type PageId } from "@/lib/content/registry";
import { ROLE_LABEL, allowedPages, isFullAccess, type UserProfile } from "@/lib/auth/access";
import { ToastProvider } from "@/components/media-admin/ui";
import MediaLibrary from "@/components/site-editor/MediaLibrary";
import { EDIT_FLAG } from "@/components/site-editor/EditProvider";
import MediaSection from "./MediaSection";
import PageImages from "./PageImages";
import UsersPanel from "./UsersPanel";

type View = "welcome" | "library" | "pages" | "pageMedia" | "media" | "users";

const TITLES: Record<View, [string, string]> = {
  welcome: ["", ""],
  library: ["Multimedia", "Todas las fotos que tiene hoy el sitio y los archivos que has subido. Puedes cambiar o borrar cada uno."],
  pageMedia: ["Multimedia de la sección", "Las fotos que tiene hoy esta página y lo que se subió para ella. Puedes cambiar o borrar cada una."],
  pages: ["Modificar sitio web", "Elige la página que quieres cambiar. Se abrirá tal como la ven los visitantes, lista para editar."],
  media: ["Transmisiones y Media", "Transmisión en vivo, archivo, proyectos, galería y canales."],
  users: ["Usuarios y accesos", "Quién puede editar cada página."],
};

function BigCard({ icon: Icon, title, text, onClick }: { icon: typeof Images; title: string; text: string; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className="group flex flex-col items-start gap-4 rounded-2xl border border-white/10 bg-white/3 p-7 text-left transition-colors hover:border-[#2979D6]/60 hover:bg-[#2979D6]/8"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#2979D6]"><Icon className="h-7 w-7 text-white" /></span>
      <span>
        <span className="block text-xl font-extrabold text-white">{title}</span>
        <span className="mt-1.5 block text-sm leading-relaxed text-white/55">{text}</span>
      </span>
      <span className="mt-auto flex items-center gap-2 text-xs font-bold uppercase tracking-[2px] text-[#8EC5F5]">
        Abrir <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </motion.button>
  );
}

export default function AdminShell({ profile, onLogout }: { profile: UserProfile; onLogout: () => void }) {
  const pages = allowedPages(profile);
  const full = isFullAccess(profile);
  const [view, setView] = useState<View>("welcome");
  const [mediaPage, setMediaPage] = useState<PageId | null>(null);
  const [libFilter, setLibFilter] = useState<"all" | "image" | "video">("all");
  const [libScope, setLibScope] = useState<string>("all");
  // Paginas con fotos fijas que se muestran segun el filtro de seccion.
  const sitePages = PAGES.filter(
    (p) => pages.includes(p.id) && p.images.length + p.galleries.length > 0 && (libScope === "all" || p.id === libScope),
  );

  // Si venias del editor, al volver al panel se apaga el modo edicion.
  useEffect(() => {
    try { sessionStorage.removeItem(EDIT_FLAG); } catch { /* nada */ }
  }, []);

  function openEditor(route: string) {
    try { sessionStorage.setItem(EDIT_FLAG, "1"); } catch { /* nada */ }
    window.location.assign(route);
  }

  const [baseTitle, subtitle] = TITLES[view];
  const title = view === "pageMedia" && mediaPage ? `Multimedia: ${PAGE_BY_ID[mediaPage].label}` : baseTitle;
  const name = profile.name.trim() || profile.email.split("@")[0];

  return (
    <ToastProvider>
      <div className="relative min-h-screen overflow-x-hidden bg-[#0A0A0A] font-sans text-white">
        <div className="pointer-events-none fixed -top-40 right-0 h-[460px] w-[700px] rounded-full bg-[#2979D6]/30 blur-[140px]" />

        <header className="relative z-10 border-b border-white/10">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
            <button type="button" onClick={() => setView("welcome")} className="flex items-center gap-3" aria-label="Inicio del panel">
              <Image src="/admin/llama.png" alt="ICAD" width={80} height={80} className="h-10 w-10 object-contain" />
              <span className="hidden text-xs font-bold uppercase tracking-[4px] text-white/60 sm:block">Administración</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="max-w-[220px] truncate text-xs text-white/60">{profile.email}</p>
                <p className="text-[10px] font-bold uppercase tracking-[2px] text-white/30">{ROLE_LABEL[profile.role]}</p>
              </div>
              <button type="button" onClick={onLogout} className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px] text-white/70 hover:bg-white/10 hover:text-white">
                <LogOut className="h-4 w-4" /> <span className="hidden sm:inline">Cerrar sesión</span>
              </button>
            </div>
          </div>
        </header>

        <main className="relative z-10 mx-auto max-w-6xl px-5 py-10 sm:py-14">
          {view === "welcome" ? (
            <>
              <div className="mb-10">
                <p className="text-xs font-bold uppercase tracking-[4px] text-[#2979D6]">Bienvenido</p>
                <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">¡Hola, {name}!</h1>
                <p className="mt-3 max-w-xl text-lg text-white/55">¿Qué quieres hacer hoy?</p>
              </div>
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                <BigCard icon={Images} title="Multimedia" text="Mira, sube y borra las fotos y los videos que usas en el sitio." onClick={() => setView("library")} />
                {pages.length > 0 && (
                  <BigCard icon={Pencil} title="Modificar sitio web" text="Entra a la página y cambia textos, fotos y secciones haciendo clic sobre ella." onClick={() => setView("pages")} />
                )}
                {pages.includes("media") && (
                  <BigCard icon={Radio} title="Transmisiones y Media" text="Transmisión en vivo, archivo de transmisiones, proyectos, galería y canales." onClick={() => setView("media")} />
                )}
                {full && (
                  <BigCard icon={Users} title="Usuarios y accesos" text="Crea cuentas para los encargados y elige qué página puede editar cada uno." onClick={() => setView("users")} />
                )}
              </div>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setView(view === "pageMedia" ? "pages" : "welcome")} className="mb-6 flex items-center gap-2 text-sm font-semibold text-white/60 hover:text-white">
                <ArrowLeft className="h-4 w-4" /> {view === "pageMedia" ? "Volver a las páginas" : "Volver al inicio"}
              </button>
              <div className="mb-8">
                <h1 className="text-3xl font-extrabold">{title}</h1>
                <p className="mt-1 max-w-2xl text-sm text-white/50">{subtitle}</p>
              </div>

              {view === "library" && (
                <div className="space-y-14">
                  <section>
                    <h2 className="text-xl font-extrabold">Archivos subidos desde el panel</h2>
                    <p className="mb-6 mt-1 text-sm text-white/50">Fotos y videos que se subieron. Mira dónde se usa cada uno, cámbialo, bórralo o sube archivos nuevos. Los filtros de aquí también filtran las fotos del sitio de más abajo.</p>
                    <MediaLibrary
                      email={profile.email}
                      mode="manage"
                      allowed={pages}
                      isFull={full}
                      filter={libFilter}
                      onFilterChange={setLibFilter}
                      scope={libScope}
                      onScopeChange={setLibScope}
                    />
                  </section>
                  {libFilter !== "video" && (
                    <section>
                      <h2 className="text-xl font-extrabold">Fotos que tiene hoy el sitio</h2>
                      <p className="mb-8 mt-1 text-sm text-white/50">
                        {libScope === "all" ? "Las de todas las páginas" : `Las de ${PAGE_BY_ID[libScope as PageId]?.label ?? "esta sección"}`}: las que trae el sitio y las que ya se cambiaron. Pulsa “Cambiar” para poner otra.
                      </p>
                      <div className="space-y-12">
                        {sitePages.length === 0 ? (
                          <p className="rounded-xl border border-dashed border-white/15 p-6 text-sm text-white/50">Esta sección no tiene fotos fijas que mostrar.</p>
                        ) : (
                          sitePages.map((p) => (
                            <div key={p.id}>
                              <h3 className="mb-5 border-b border-white/10 pb-3 text-lg font-bold">{p.label}</h3>
                              <PageImages pageId={p.id} email={profile.email} />
                            </div>
                          ))
                        )}
                      </div>
                    </section>
                  )}
                </div>
              )}
              {view === "pageMedia" && mediaPage && (
                <div className="space-y-14">
                  <section>
                    <h2 className="text-xl font-extrabold">Imágenes que están en esta página</h2>
                    <p className="mb-6 mt-1 text-sm text-white/50">Las que trae el sitio y las que ya se cambiaron. Pulsa “Cambiar” para poner otra.</p>
                    <PageImages key={mediaPage} pageId={mediaPage} email={profile.email} />
                  </section>
                  <section>
                    <h2 className="text-xl font-extrabold">Archivos subidos para esta sección</h2>
                    <p className="mb-6 mt-1 text-sm text-white/50">Lo que se subió desde el panel y se usa aquí. Puedes cambiarlo o borrarlo.</p>
                    <MediaLibrary key={mediaPage} email={profile.email} mode="manage" allowed={pages} isFull={full} scopePageId={mediaPage} />
                  </section>
                </div>
              )}

              {view === "pages" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {pages.filter((id) => id !== "general").map((id) => (
                    <div key={id} className="flex flex-col gap-4 rounded-xl border border-white/10 bg-white/3 p-5">
                      <div>
                        <p className="text-lg font-bold">{PAGE_BY_ID[id].label}</p>
                        <p className="mt-1 text-sm text-white/50">{PAGE_BY_ID[id].description}</p>
                      </div>
                      <div className="mt-auto flex flex-wrap gap-2">
                        <button type="button" onClick={() => openEditor(PAGE_BY_ID[id].route)}
                          className="flex items-center gap-2 rounded-lg bg-[#2979D6] px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px] text-white">
                          <Pencil className="h-4 w-4" /> Editar página
                        </button>
                        <button type="button" onClick={() => { setMediaPage(id); setView("pageMedia"); }}
                          className="flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-bold uppercase tracking-[1.5px] text-white hover:bg-white/10">
                          <Images className="h-4 w-4" /> Fotos y videos
                        </button>
                      </div>
                    </div>
                  ))}
                  {pages.includes("general") && (
                    <button type="button" onClick={() => openEditor("/")}
                      className="group flex items-center justify-between gap-4 rounded-xl border border-dashed border-white/15 p-5 text-left hover:border-[#2979D6]/60">
                      <span>
                        <span className="block text-lg font-bold">Menú y pie de página</span>
                        <span className="mt-1 block text-sm text-white/50">Se editan desde cualquier página: el menú está arriba y el pie de página al final.</span>
                      </span>
                      <Pencil className="h-5 w-5 shrink-0 text-[#8EC5F5]" />
                    </button>
                  )}
                </div>
              )}

              {view === "media" && <MediaSection />}
              {view === "users" && full && <UsersPanel selfEmail={profile.email} />}
            </>
          )}
        </main>
      </div>
    </ToastProvider>
  );
}
