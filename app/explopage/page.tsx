import { Banner } from "@/components/exploradores/bannerExplo";
import HeroExploradores from "@/components/exploradores/HeroExploradores";
import CodigoHonor from "@/components/exploradores/CodigoHonor";
import SignificadoEmblema from "@/components/exploradores/SignificadoEmblema";
import ProgramaEdades from "@/components/exploradores/ProgramaEdadesER";
import UneteExplo from "@/components/exploradores/UneteExplo";
import { Sections } from "@/components/site-editor/Sections";

export default function Home() {
  return (
    <Sections
      pageId="exploradores"
      className="min-h-screen bg-[#F8F5EC] text-[#0B1F4D]"
      sections={[
        { key: "banner", label: "Banner", node: <Banner /> },
        { key: "hero", label: "Presentación", node: <HeroExploradores /> },
        { key: "codigoHonor", label: "Código de honor", node: <CodigoHonor /> },
        { key: "significadoEmblema", label: "Significado del emblema", node: <SignificadoEmblema /> },
        { key: "programaEdades", label: "Programa por edades", node: <ProgramaEdades /> },
        { key: "uneteExplo", label: "Únete", node: <UneteExplo /> },
      ]}
    />
  );
}
