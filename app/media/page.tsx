import type { Metadata } from "next";
import { MediaDataProvider } from "@/components/media/MediaDataProvider";
import HeroMedia from "@/components/media/HeroMedia";
import LiveSectionMedia from "@/components/media/LiveSectionMedia";
import ArchiveMedia from "@/components/media/ArchiveMedia";
import AboutMedia from "@/components/media/AboutMedia";
import ProjectsMedia from "@/components/media/ProjectsMedia";
import GalleryMedia from "@/components/media/GalleryMedia";

export const metadata: Metadata = {
  title: "Media | ICAD",
  description:
    "Transmisiones en vivo, archivo de cultos y proyectos del ministerio de Media de la Iglesia Canaán El Refugio.",
};

// La pagina es estatica; los datos llegan en vivo desde Firestore en el navegador.
export default function MediaPage() {
  return (
    <MediaDataProvider>
      <div className="min-h-screen bg-black">
        <HeroMedia />
        <LiveSectionMedia />
        <ArchiveMedia />
        <AboutMedia />
        <ProjectsMedia />
        <GalleryMedia />
      </div>
    </MediaDataProvider>
  );
}
