import { BannerEdc } from "@/components/edc/bannerEdc";
import QuienesSomosEdc from "@/components/edc/QuienesSomosEdc";
import ActividadesEdc from "@/components/edc/ActividadesEdc";
import GaleriaEdc from "@/components/edc/GaleriaEdc";
import UneteEdc from "@/components/edc/UneteEdc";
import { HeaderEdc } from "@/components/edc/headerEdc";
import { Sections } from "@/components/site-editor/Sections";

export default function EmbajadoresDeCristoPage() {
  return (
    <Sections
      pageId="edc"
      className="min-h-screen bg-[#F8F9FA] text-[#251E40]"
      before={<HeaderEdc />}
      sections={[
        { key: "banner", label: "Banner", node: <BannerEdc /> },
        { key: "quienesSomos", label: "Quiénes somos", node: <QuienesSomosEdc /> },
        { key: "actividades", label: "Actividades", node: <ActividadesEdc /> },
        { key: "galeria", label: "Galería", node: <GaleriaEdc /> },
        { key: "unete", label: "Únete", node: <UneteEdc /> },
      ]}
    />
  );
}
