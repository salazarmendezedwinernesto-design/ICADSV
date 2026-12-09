import type { Metadata } from "next";
import { MediaDataProvider } from "@/components/media/MediaDataProvider";
import HeroMedia from "@/components/media/HeroMedia";
import LiveSectionMedia from "@/components/media/LiveSectionMedia";
import ArchiveMedia from "@/components/media/ArchiveMedia";
import AboutMedia from "@/components/media/AboutMedia";
import ProjectsMedia from "@/components/media/ProjectsMedia";
import GalleryMedia from "@/components/media/GalleryMedia";
import { Sections } from "@/components/site-editor/Sections";

export const metadata: Metadata = {
  title: "Media | ICAD",
  description:
    "Transmisiones en vivo, archivo de cultos y proyectos del ministerio de Media de la Iglesia Canaán El Refugio.",
};

// La pagina es estatica; los datos llegan en vivo desde Firestore en el navegador.
export default function MediaPage() {
  return (
    <MediaDataProvider>
      <Sections
        pageId="media"
        as="div"
        className="min-h-screen bg-black"
        sections={[
          { key: "hero", label: "Portada", node: <HeroMedia /> },
          { key: "live", label: "Transmisión en vivo", node: <LiveSectionMedia /> },
          { key: "archive", label: "Transmisiones anteriores", node: <ArchiveMedia /> },
          { key: "about", label: "Quiénes somos", node: <AboutMedia /> },
          { key: "projects", label: "Proyectos", node: <ProjectsMedia /> },
          { key: "gallery", label: "Galería", node: <GalleryMedia /> },
        ]}
      />
    </MediaDataProvider>
  );
}
