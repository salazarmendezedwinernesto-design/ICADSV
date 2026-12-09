"use client";

import { useState } from "react";
import { Briefcase, Images, Link2, Radio, Video } from "lucide-react";
import { MediaDataProvider } from "@/components/media/MediaDataProvider";
import LiveTab from "@/components/media-admin/LiveTab";
import TransmissionsTab from "@/components/media-admin/TransmissionsTab";
import ProjectsTab from "@/components/media-admin/ProjectsTab";
import GalleryTab from "@/components/media-admin/GalleryTab";
import ChannelsTab from "@/components/media-admin/ChannelsTab";

// Herramientas del ministerio de Media (transmision en vivo, archivo, proyectos, galeria, canales).
const TABS = [
  { id: "live", label: "En vivo", Icon: Radio },
  { id: "transmissions", label: "Transmisiones", Icon: Video },
  { id: "projects", label: "Proyectos", Icon: Briefcase },
  { id: "gallery", label: "Galería", Icon: Images },
  { id: "channels", label: "Canales", Icon: Link2 },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function MediaSection() {
  const [tab, setTab] = useState<TabId>("live");
  return (
    <MediaDataProvider>
      <nav className="mb-8 flex gap-2 overflow-x-auto pb-1">
        {TABS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[1px] transition-colors ${
              tab === id ? "bg-[#2979D6] text-white" : "bg-white/5 text-white/60 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </nav>
      {tab === "live" && <LiveTab />}
      {tab === "transmissions" && <TransmissionsTab />}
      {tab === "projects" && <ProjectsTab />}
      {tab === "gallery" && <GalleryTab />}
      {tab === "channels" && <ChannelsTab />}
    </MediaDataProvider>
  );
}
