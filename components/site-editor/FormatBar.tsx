"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { AlignCenter, AlignLeft, AlignRight, Bold, Eraser, Italic, List, Palette, Pilcrow, Underline } from "lucide-react";
import { FONT_OPTIONS, SIZE_OPTIONS } from "@/lib/content/rich";

const COLORS = ["#FFFFFF", "#000000", "#002B4D", "#2979D6", "#E11D2E", "#F2B705", "#16A34A", "#7C3AED", "#EA580C", "#6B7280"];

type Menu = null | "color" | "size" | "font";

const BTN =
  "flex h-9 min-w-9 items-center justify-center rounded-md px-2 text-xs font-bold text-white transition-colors hover:bg-white/15";
// Los botones no deben quitarle el cursor al texto.
const keep = (e: React.MouseEvent) => e.preventDefault();

function ToolButton({ label, icon, run }: { label: string; icon: React.ReactNode; run: () => void }) {
  return (
    <button type="button" aria-label={label} title={label} className={BTN} onMouseDown={keep} onClick={run}>
      {icon}
    </button>
  );
}

// Barra flotante de formato: aparece junto al texto que se esta editando.
// Con el cursor sin seleccionar nada, el formato se aplica a todo el texto;
// si se selecciona una parte, solo a esa parte.
export function FormatBar() {
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const saved = useRef<Range | null>(null);

  // Que texto se esta editando (los de solo texto simple no llevan barra).
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-icad-text]") as HTMLElement | null;
      if (el && !el.hasAttribute("data-icad-plain")) {
        setTarget(el);
        setMenu(null);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        if (active?.closest?.("[data-icad-text]") || active?.closest?.("[data-icad-format]")) return;
        setTarget(null);
        setMenu(null);
      }, 0);
    };
    const onSel = () => {
      const sel = window.getSelection();
      if (sel && sel.rangeCount && target && target.contains(sel.anchorNode)) {
        saved.current = sel.getRangeAt(0).cloneRange();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("selectionchange", onSel);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("selectionchange", onSel);
    };
  }, [target]);

  const place = useCallback(() => {
    if (!target || !barRef.current) return setPos(null);
    const r = target.getBoundingClientRect();
    const bar = barRef.current.getBoundingClientRect();
    // La altura que cuenta es la de la fila de botones, no la de los menus abiertos.
    const rowH = barRef.current.firstElementChild?.getBoundingClientRect().height ?? bar.height;
    let top = r.top - rowH - 10;
    if (top < 8) top = Math.min(r.bottom + 10, window.innerHeight - rowH - 80);
    const left = Math.max(8, Math.min(r.left, window.innerWidth - bar.width - 8));
    setPos({ top, left });
  }, [target]);

  useLayoutEffect(() => {
    place();
    if (!target) return;
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    const ro = new ResizeObserver(place);
    ro.observe(target);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
      ro.disconnect();
    };
  }, [target, place]);

  // Aplica un cambio sobre la seleccion guardada (o sobre todo el texto).
  function apply(fn: (el: HTMLElement) => void, wholeIfCollapsed = true) {
    const el = target;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (!sel) return;
    let r = saved.current;
    if (!r || !el.contains(r.commonAncestorContainer)) {
      r = document.createRange();
      r.selectNodeContents(el);
      if (!wholeIfCollapsed) r.collapse(false);
    } else if (r.collapsed && wholeIfCollapsed) {
      r = document.createRange();
      r.selectNodeContents(el);
    }
    sel.removeAllRanges();
    sel.addRange(r);
    fn(el);
    saved.current = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const cmd = (name: string, value?: string) => document.execCommand(name, false, value);
  const css = (on: boolean) => cmd("styleWithCSS", on ? "true" : "false");

  const setColor = (c: string, close = true) => {
    apply(() => { css(true); cmd("foreColor", c); });
    if (close) setMenu(null);
  };
  const setFont = (name: string) => {
    apply(() => { css(true); cmd("fontName", name); });
    setMenu(null);
  };
  const setSize = (value: string) => {
    setMenu(null);
    apply((el) => {
      if (value === "inherit") {
        // Vuelve al tamano original: quita los tamanos puestos antes.
        el.querySelectorAll<HTMLElement>("[style*='font-size']").forEach((n) => n.style.removeProperty("font-size"));
        el.querySelectorAll("font[size]").forEach((n) => n.removeAttribute("size"));
        return;
      }
      css(false);
      cmd("fontSize", "7"); // truco estandar: luego se cambia por el tamano elegido
      el.querySelectorAll<HTMLElement>('font[size="7"]').forEach((f) => {
        const span = document.createElement("span");
        span.style.fontSize = value;
        while (f.firstChild) span.appendChild(f.firstChild);
        f.replaceWith(span);
      });
    });
  };

  const btn = BTN;
  const sep = <span className="mx-1 h-6 w-px bg-white/15" />;

  return (
    <div
      ref={barRef}
      data-icad-ui
      data-icad-format
      onMouseDown={keep}
      style={{ top: pos?.top ?? -999, left: pos?.left ?? -999, visibility: target && pos ? "visible" : "hidden" }}
      className="fixed z-2200 max-w-[96vw]"
    >
      <div className="flex flex-wrap items-center gap-0.5 rounded-xl border border-white/15 bg-[#111] p-1.5 shadow-2xl">
        <ToolButton label="Negrita" icon={<Bold className="h-4 w-4" />} run={() => apply(() => { css(true); cmd("bold"); })} />
        <ToolButton label="Cursiva" icon={<Italic className="h-4 w-4" />} run={() => apply(() => { css(true); cmd("italic"); })} />
        <ToolButton label="Subrayado" icon={<Underline className="h-4 w-4" />} run={() => apply(() => { css(true); cmd("underline"); })} />
        {sep}
        <button type="button" className={btn} onMouseDown={keep} onClick={() => setMenu(menu === "font" ? null : "font")}>Tipografía ▾</button>
        <button type="button" className={btn} onMouseDown={keep} onClick={() => setMenu(menu === "size" ? null : "size")}>Tamaño ▾</button>
        <button type="button" className={btn} onMouseDown={keep} onClick={() => setMenu(menu === "color" ? null : "color")}>
          <Palette className="mr-1.5 h-4 w-4" /> Color ▾
        </button>
        {sep}
        <ToolButton label="Alinear a la izquierda" icon={<AlignLeft className="h-4 w-4" />} run={() => apply(() => cmd("justifyLeft"))} />
        <ToolButton label="Centrar" icon={<AlignCenter className="h-4 w-4" />} run={() => apply(() => cmd("justifyCenter"))} />
        <ToolButton label="Alinear a la derecha" icon={<AlignRight className="h-4 w-4" />} run={() => apply(() => cmd("justifyRight"))} />
        {sep}
        <ToolButton label="Lista con viñetas" icon={<List className="h-4 w-4" />} run={() => apply(() => cmd("insertUnorderedList"), false)} />
        <button type="button" className={`${btn} gap-1.5`} title="Agregar un párrafo nuevo" onMouseDown={keep} onClick={() => apply(() => cmd("insertParagraph"), false)}>
          <Pilcrow className="h-4 w-4" /> Párrafo
        </button>
        <ToolButton label="Quitar formato" icon={<Eraser className="h-4 w-4" />} run={() => apply(() => cmd("removeFormat"))} />
      </div>

      {menu === "color" && (
        <div className="mt-1.5 w-60 rounded-xl border border-white/15 bg-[#111] p-3 shadow-2xl">
          <div className="grid grid-cols-5 gap-2">
            {COLORS.map((c) => (
              <button key={c} type="button" aria-label={`Color ${c}`} onMouseDown={keep} onClick={() => setColor(c)}
                style={{ background: c }} className="h-8 w-8 rounded-full border border-white/30 transition-transform hover:scale-110" />
            ))}
          </div>
          <label className="mt-3 flex items-center justify-between gap-3 text-xs font-bold uppercase tracking-wider text-white/70">
            Otro color
            <input type="color" defaultValue="#2979d6" onChange={(e) => setColor(e.target.value, false)} className="h-8 w-12 cursor-pointer rounded border border-white/20 bg-transparent" />
          </label>
        </div>
      )}
      {menu === "size" && (
        <div className="mt-1.5 w-52 rounded-xl border border-white/15 bg-[#111] p-1.5 shadow-2xl">
          {SIZE_OPTIONS.map((o) => (
            <button key={o.label} type="button" onMouseDown={keep} onClick={() => setSize(o.css)}
              className="block w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-white hover:bg-white/10">
              {o.label}
            </button>
          ))}
        </div>
      )}
      {menu === "font" && (
        <div className="mt-1.5 w-60 rounded-xl border border-white/15 bg-[#111] p-1.5 shadow-2xl">
          {FONT_OPTIONS.map((f) => (
            <button key={f.name} type="button" onMouseDown={keep} onClick={() => setFont(f.name)}
              style={{ fontFamily: f.stack }} className="block w-full rounded-md px-3 py-2 text-left text-base text-white hover:bg-white/10">
              {f.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
