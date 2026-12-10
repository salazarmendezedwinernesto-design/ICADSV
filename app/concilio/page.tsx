import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Concilio Misionero Femenil | ICADSV" };

export default function Page() {
  return (
    <section className="min-h-[70vh] flex flex-col items-center justify-center gap-6 bg-[#0B1F4D] px-6 py-32 text-center text-white">
      <h1 className="text-3xl sm:text-5xl font-bold">Concilio Misionero Femenil</h1>
      <p className="max-w-md text-lg">Muy pronto encontrarás aquí la información de este ministerio.</p>
      <Link href="/" className="bg-[#F2B705] px-6 py-3 font-bold text-[#0B1F4D]">
        Volver al inicio
      </Link>
    </section>
  );
}
