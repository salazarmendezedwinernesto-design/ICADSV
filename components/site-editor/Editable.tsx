"use client";

import { useEffect, useLayoutEffect, useRef, type ElementType } from "react";
import { encodeFromElement, escapeHtml, toEditableHtml } from "@/lib/content/rich";

// Texto que se edita escribiendo directamente sobre la pagina.
//   value / onChange usan el formato de guardado: texto simple, o HTML limpio
//   con prefijo RICH cuando hay formato o varios parrafos (ver lib/content/rich).
//   rich={false}: solo texto simple (por ejemplo, el texto de un boton).
export function Editable({
  value,
  onChange,
  as = "span",
  className = "",
  placeholder = "Escribe aquí…",
  multiline = false,
  rich = true,
}: {
  value: string;
  onChange: (v: string) => void;
  as?: "span" | "div" | "p" | "h2" | "h3";
  className?: string;
  placeholder?: string;
  multiline?: boolean; // Enter crea un parrafo nuevo
  rich?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(onChange);
  useEffect(() => {
    latest.current = onChange;
  });
  const Tag = as as ElementType;

  // Pone el contenido sin que React lo vuelva a escribir mientras se teclea.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || document.activeElement === el) return;
    const html = rich ? toEditableHtml(value) : escapeHtml(value);
    if (el.innerHTML !== html) el.innerHTML = html;
  }, [value, rich]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const commit = (el: HTMLElement) => {
    if (timer.current) clearTimeout(timer.current);
    latest.current(encodeFromElement(el, rich));
  };

  return (
    <Tag
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      spellCheck
      data-placeholder={placeholder}
      data-icad-text=""
      data-icad-plain={rich ? undefined : ""}
      className={`icad-editable ${className}`.trim()}
      // Dentro de enlaces y botones: escribir sin que se active el enlace.
      onClick={(e: React.MouseEvent) => e.preventDefault()}
      onFocus={() => {
        // Que Enter cree parrafos <p> y no <div>.
        try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch { /* nada */ }
      }}
      onKeyUp={(e: React.KeyboardEvent) => {
        e.stopPropagation();
        if (e.key === " ") e.preventDefault();
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        e.stopPropagation();
        // En textos cortos Enter termina de editar; Shift+Enter hace un salto de linea.
        if (e.key === "Enter" && !multiline && !(rich && e.shiftKey)) {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      onInput={(e: React.FormEvent<HTMLElement>) => {
        const el = e.currentTarget;
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => commit(el), 350);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => commit(e.currentTarget)}
      onPaste={(e: React.ClipboardEvent) => {
        e.preventDefault(); // siempre se pega como texto, sin formato ajeno
        const text = e.clipboardData.getData("text/plain");
        if (rich && multiline && /\n/.test(text.trim())) {
          const html = text
            .trim()
            .split(/\r?\n+/)
            .map((l) => `<p>${escapeHtml(l)}</p>`)
            .join("");
          document.execCommand("insertHTML", false, html);
        } else {
          document.execCommand("insertText", false, text.replace(/\s*\n+\s*/g, " "));
        }
      }}
    />
  );
}
