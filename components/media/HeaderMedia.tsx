"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { Tx } from "@/components/site-editor/Tx";
import { useContentT } from "@/lib/content/hooks";

// Header exclusivo de la página de Media. Misma estructura que el header de
// Embajadores de Cristo (con el logo de Canaán), con la paleta negro y rojo
// de Media.
export function HeaderMedia() {
  const t = useContentT("app.nav");
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Paleta Media: negro (#0A0A0A) y rojo (#E11D2E)
  const menuLinkBase =
    "relative px-4 py-2 text-sm font-semibold tracking-wide rounded-md transition-colors duration-200 after:content-[''] after:absolute after:left-4 after:right-4 after:-bottom-0.5 after:h-[2px] after:bg-[#E11D2E] after:scale-x-0 after:origin-left after:transition-transform after:duration-200 hover:after:scale-x-100";
  const menuLinkClasses = `${menuLinkBase} ${isScrolled ? "text-[#0A0A0A] hover:text-[#E11D2E]" : "text-white hover:text-white"}`;
  const headerWrapperClasses = `left-0 right-0 z-50 mx-auto px-3 sm:px-6 transition-all duration-300 ${isScrolled ? "fixed top-0 bg-white shadow-[0_2px_20px_rgba(10,10,10,0.15)] border-b-2 border-[#E11D2E]" : "absolute top-4 bg-transparent"}`;
  const mobileMenuClasses = `md:hidden rounded-xl mt-2 pb-3 mx-0 overflow-hidden transition-all duration-300 ease-out origin-top bg-white shadow-2xl ring-1 ring-[#0A0A0A]/10 ${isOpen ? "max-h-[620px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`;
  const mobileButtonClasses = `md:hidden ml-auto p-2 rounded-md transition duration-200 ease-out active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D2E]/40 ${isScrolled ? "text-[#0A0A0A] hover:bg-[#0A0A0A]/5" : "text-white hover:bg-white/10"}`;
  const mobileLinkClasses =
    "block px-5 py-2.5 text-sm text-[#0A0A0A] font-semibold transition hover:bg-[#0A0A0A]/5 active:scale-[0.98] active:bg-[#0A0A0A]/10";
  const mobileSubLinkClasses =
    "block px-9 py-2 text-sm text-[#0A0A0A]/80 transition hover:bg-[#E11D2E]/5 hover:text-[#E11D2E] active:scale-[0.98]";
  const mobileSubmenuBg = "bg-[#F5F5F5]";

  return (
    <div id="inicio" className={headerWrapperClasses}>
      {/* Desktop Navigation */}
      <div className="flex h-16 sm:h-20 justify-between items-center gap-4">
        {/* Logo */}
        <div className="flex items-center shrink-0">
          <Link
            href="/"
            className="shrink-0 w-16 sm:w-20 transition-transform duration-200 hover:scale-105"
            title={t("irAPaginaPrincipal")}
          >
            <Image
              src="/assets/logo canaan.png"
              alt="Logo Iglesia Canaán"
              width={80}
              height={80}
              className="w-full h-auto drop-shadow-sm"
            />
          </Link>
        </div>

        {/* Desktop Menu */}
        <nav className="hidden md:flex gap-1 items-center ml-auto">
          <Link href="/" className={menuLinkClasses}>
            <Tx t={t} k="inicio" />
          </Link>

          {/* Nuevas Generaciones Dropdown */}
          <div className="relative group">
            <button className={menuLinkClasses}>
              <Tx t={t} k="nuevasGeneraciones" />
            </button>
            <div className="absolute left-0 top-full pt-2 w-56 hidden group-hover:block">
              <div className="rounded-lg overflow-hidden bg-white shadow-[0_10px_30px_rgba(10,10,10,0.25)] ring-1 ring-[#0A0A0A]/10 border-t-2 border-[#E11D2E]">
                <Link
                  href="/explopage"
                  className="block px-4 py-2.5 text-sm text-[#0A0A0A] font-medium hover:bg-[#E11D2E]/5 hover:text-[#E11D2E] transition-colors"
                >
                  <Tx t={t} k="exploradoresDelRey" />
                </Link>
                <Link
                  href="/nuevas-generaciones/misioneritas"
                  className="block px-4 py-2.5 text-sm text-[#0A0A0A] font-medium hover:bg-[#E11D2E]/5 hover:text-[#E11D2E] transition-colors"
                >
                  <Tx t={t} k="misioneritas" />
                </Link>
                <Link
                  href="/escuelaBiblica"
                  className="block px-4 py-2.5 text-sm text-[#0A0A0A] font-medium hover:bg-[#E11D2E]/5 hover:text-[#E11D2E] transition-colors"
                >
                  <Tx t={t} k="escuelaBiblica" />
                </Link>
                <Link
                  href="/EDC"
                  className="block px-4 py-2.5 text-sm text-[#0A0A0A] font-medium hover:bg-[#E11D2E]/5 hover:text-[#E11D2E] transition-colors"
                >
                  <Tx t={t} k="embajadoresDeCristo" />
                </Link>
              </div>
            </div>
          </div>

          <Link href="/fraternidad" className={menuLinkClasses}>
            <Tx t={t} k="fraternidad" />
          </Link>

          <Link href="/concilio" className={menuLinkClasses}>
            <Tx t={t} k="concilio" />
          </Link>

          <Link href="/misiones" className={menuLinkClasses}>
            <Tx t={t} k="misiones" />
          </Link>

          <Link href="/media" className={menuLinkClasses}>
            <Tx t={t} k="media" />
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          onClick={toggleMenu}
          className={mobileButtonClasses}
          aria-label={t("toggleMenu")}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <nav className={mobileMenuClasses} aria-hidden={!isOpen}>
        <Link
          href="/"
          className={mobileLinkClasses}
          onClick={() => setIsOpen(false)}
        >
          <Tx t={t} k="inicio" />
        </Link>

        {/* Mobile Nuevas Generaciones */}
        <div>
          <button
            onClick={() => setIsOpen(isOpen)}
            className="w-full text-left px-5 py-2.5 text-sm text-[#0A0A0A] font-semibold transition hover:bg-[#0A0A0A]/5 active:scale-[0.98] active:bg-[#0A0A0A]/10"
          >
            <Tx t={t} k="nuevasGeneraciones" />
          </button>
          <div className={mobileSubmenuBg}>
            <Link
              href="/explopage"
              className={mobileSubLinkClasses}
              onClick={() => setIsOpen(false)}
            >
              <Tx t={t} k="exploradoresDelRey" />
            </Link>
            <Link
              href="/nuevas-generaciones/misioneritas"
              className={mobileSubLinkClasses}
              onClick={() => setIsOpen(false)}
            >
              <Tx t={t} k="misioneritas" />
            </Link>
            <Link
              href="/escuelaBiblica"
              className={mobileSubLinkClasses}
              onClick={() => setIsOpen(false)}
            >
              <Tx t={t} k="escuelaBiblica" />
            </Link>
            <Link
              href="/EDC"
              className={mobileSubLinkClasses}
              onClick={() => setIsOpen(false)}
            >
              <Tx t={t} k="embajadoresDeCristo" />
            </Link>
          </div>
        </div>

        <Link
          href="/fraternidad"
          className={mobileLinkClasses}
          onClick={() => setIsOpen(false)}
        >
          <Tx t={t} k="fraternidad" />
        </Link>

        <Link
          href="/concilio"
          className={mobileLinkClasses}
          onClick={() => setIsOpen(false)}
        >
          <Tx t={t} k="concilio" />
        </Link>

        <Link
          href="/misiones"
          className={mobileLinkClasses}
          onClick={() => setIsOpen(false)}
        >
          <Tx t={t} k="misiones" />
        </Link>

        <Link
          href="/media"
          className={mobileLinkClasses}
          onClick={() => setIsOpen(false)}
        >
          <Tx t={t} k="media" />
        </Link>
      </nav>
    </div>
  );
}
