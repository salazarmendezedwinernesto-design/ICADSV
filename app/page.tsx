import { Banner } from "@/components/icad/banner";
import { Ministerios } from "@/components/icad/ministerios";
import DescriptionChurch from "@/components/icad/descriptionChurch";
import Services from "@/components/icad/services";
import Location from "@/components/icad/location";
import { Sections } from "@/components/site-editor/Sections";

export default function Home() {
  return (
    <Sections
      pageId="home"
      as="div"
      className="min-h-screen bg-transparent"
      sections={[
        { key: "banner", label: "Banner", node: <Banner /> },
        { key: "descripcion", label: "Bienvenida", node: <DescriptionChurch /> },
        { key: "servicios", label: "Servicios", node: <Services /> },
        { key: "ministerios", label: "Ministerios", node: <Ministerios /> },
        { key: "ubicacion", label: "Ubicación", node: <Location /> },
      ]}
    />
  );
}
