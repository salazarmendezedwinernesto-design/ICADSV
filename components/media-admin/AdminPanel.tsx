"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  Images,
  Link2,
  LogOut,
  Radio,
  Video,
  Briefcase,
} from "lucide-react";
import { MediaDataProvider, useMedia } from "@/components/media/MediaDataProvider";
import { ToastProvider } from "./ui";
import LiveTab from "./LiveTab";
import TransmissionsTab from "./TransmissionsTab";
import ProjectsTab from "./ProjectsTab";
import GalleryTab from "./GalleryTab";
import ChannelsTab from "./ChannelsTab";

const TABS = [
  { id: "live", label: "En vivo", Icon: Radio },
  { id: "transmissions", label: "Transmisiones", Icon: Video },
  { id: "projects", label: "Proyectos", Icon: Briefcase },
  { id: "gallery", label: "Galería", Icon: Images },
  { id: "channels", label: "Canales", Icon: Link2 },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminPanel({
  email,
  onLogout,
}: {
  email: string;
  onLogout: () => void;
}) {
  return (
    <ToastProvider>
      <MediaDataProvider>
        <Shell email={email} onLogout={onLogout} />
      </MediaDataProvider>
    </ToastProvider>
  );
}

function Shell({ email, onLogout }: { email: string; onLogout: () => void }) {
  const { liveActive } = useMedia();
  const [tab, setTab] = useState<TabId>("live");
  const current = TABS.find((t) => t.id === tab)!;

  return (
    <>
      <div className="relative min-h-screen overflow-x-hidden bg-[#0A0A0A] text-white lg:flex">
        <div className="pointer-events-none fixed -top-40 right-0 h-[420px] w-[620px] rounded-full bg-[#E11D2E]/10 blur-[130px]" />

        {/* Barra lateral (escritorio) */}
        <aside className="relative z-10 hidden w-64 shrink-0 flex-col border-r border-white/10 bg-[#0d0d0d] lg:flex">
          <div className="flex flex-col items-center px-6 pt-8">
            <Image
              src="/assets/media/crew-logo.png"
              alt="ICAD Crew"
              width={200}
              height={200}
              className="h-28 w-28 object-contain"
            />
            <p className="mt-1 text-[10px] font-bold uppercase tracking-[5px] text-white/50">
              Panel de Media
            </p>
          </div>

          <nav className="mt-8 flex-1 space-y-1 px-4">
            {TABS.map(({ id, label, Icon }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className="relative flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold"
              >
                {tab === id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-lg bg-[#E11D2E]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon
                  className={`relative h-4 w-4 ${tab === id ? "text-white" : "text-white/50"}`}
                />
                <span className={`relative ${tab === id ? "text-white" : "text-white/60"}`}>
                  {label}
                </span>
                {id === "live" && liveActive && (
                  <span className="relative ml-auto flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="space-y-2 border-t border-white/10 p-4">
            <a
              href="/es/media/"
              target="_blank" rel="noopener noreferrer"
              className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              Ver página <ExternalLink className="h-4 w-4" />
            </a>
            <p className="truncate px-4 pt-1 text-xs text-white/35">{email}</p>
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-sm text-white/60 transition-colors hover:bg-white/5 hover:text-white"
            >
              Cerrar sesión <LogOut className="h-4 w-4" />
            </button>
          </div>
        </aside>

        <div className="relative z-10 min-w-0 flex-1">
          {/* Barra superior (móvil) */}
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0A0A0A]/90 backdrop-blur lg:hidden">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3">
                <Image
                  src="/assets/media/crew-logo.png"
                  alt="ICAD Crew"
                  width={80}
                  height={80}
                  className="h-10 w-10 object-contain"
                />
                <span className="text-xs font-bold uppercase tracking-[4px] text-white/60">
                  Panel de Media
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Cerrar sesión"
                className="rounded-lg p-2 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
              {TABS.map(({ id, label, Icon }) => (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className="relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[1px]"
                >
                  {tab === id && (
                    <motion.span
                      layoutId="nav-active-mobile"
                      className="absolute inset-0 rounded-full bg-[#E11D2E]"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon className={`relative h-3.5 w-3.5 ${tab === id ? "text-white" : "text-white/50"}`} />
                  <span className={`relative ${tab === id ? "text-white" : "text-white/60"}`}>
                    {label}
                  </span>
                </button>
              ))}
            </nav>
          </header>

          <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
            <motion.div
              key={current.id + "-title"}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <p className="text-xs font-bold uppercase tracking-[4px] text-[#E11D2E]">
                Administración
              </p>
              <h1 className="mt-1 text-3xl font-extrabold">{current.label}</h1>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {tab === "live" && <LiveTab />}
                {tab === "transmissions" && <TransmissionsTab />}
                {tab === "projects" && <ProjectsTab />}
                {tab === "gallery" && <GalleryTab />}
                {tab === "channels" && <ChannelsTab />}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </>
  );
}
