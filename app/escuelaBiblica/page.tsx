import { HeaderEscuelaBiblica } from "@/components/escuela-biblica/headerEscuelaBiblica";
import { BannerEscuelaBiblica } from "@/components/escuela-biblica/banerescuelabiblica";
import HeroEscuelaBiblica from "@/components/escuela-biblica/heroescuelabiblica";
import QueEncontrarasEscuelaBiblica from "@/components/escuela-biblica/Queencontrarasescuelabiblica";
import ClasesPorEdadEscuelaBiblica from "@/components/escuela-biblica/Clasesporedadescuelabiblica";
import GaleriaEscuelaBiblica from "@/components/escuela-biblica/Galeriaescuelabiblica";
import { Sections } from "@/components/site-editor/Sections";

export default function EscuelaBiblicaPage() {
  return (
    <Sections
      pageId="escuelaBiblica"
      className="min-h-screen bg-[#FDFAF0] text-[#0B1F4D]"
      before={<HeaderEscuelaBiblica />}
      sections={[
        { key: "banner", label: "Banner", node: <BannerEscuelaBiblica /> },
        { key: "hero", label: "Presentación", node: <HeroEscuelaBiblica /> },
        { key: "queEncontraras", label: "¿Qué encontrarás?", node: <QueEncontrarasEscuelaBiblica /> },
        { key: "clasesPorEdad", label: "Clases por edades", node: <ClasesPorEdadEscuelaBiblica /> },
        { key: "galeria", label: "Galería", node: <GaleriaEscuelaBiblica /> },
      ]}
    />
  );
}
