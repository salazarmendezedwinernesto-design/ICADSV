import { BannerMisioneritas } from "@/components/misioneritas/bannerMisioneritas";
import HeroMisioneritas from "@/components/misioneritas/HeroMisioneritas";
import DivisionesMisioneritas from "@/components/misioneritas/DivisionesMisioneritas";
import PromesasMisioneritas from "@/components/misioneritas/PromesasMisioneritas";
import CodigoLemaMisioneritas from "@/components/misioneritas/CodigoLemaMisioneritas";
import ImpactoMisioneritas from "@/components/misioneritas/ImpactoMisioneritas";
import UneteMisioneritas from "@/components/misioneritas/UneteMisioneritas";
import { Sections } from "@/components/site-editor/Sections";

export default function MisioneritasPage() {
  return (
    <Sections
      pageId="misioneritas"
      className="min-h-screen bg-[#F3FBFD] text-[#0B1F4D]"
      sections={[
        { key: "banner", label: "Banner", node: <BannerMisioneritas /> },
        { key: "hero", label: "Presentación", node: <HeroMisioneritas /> },
        { key: "divisiones", label: "Divisiones", node: <DivisionesMisioneritas /> },
        { key: "promesas", label: "Promesas", node: <PromesasMisioneritas /> },
        { key: "codigoLema", label: "Código y lema", node: <CodigoLemaMisioneritas /> },
        { key: "impacto", label: "Impacto", node: <ImpactoMisioneritas /> },
        { key: "unete", label: "Únete", node: <UneteMisioneritas /> },
      ]}
    />
  );
}
