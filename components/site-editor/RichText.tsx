import { createElement } from "react";
import { isRich, richHtml } from "@/lib/content/rich";

// Muestra un texto guardado: con formato (HTML limpio) o simple.
export function RichText({
  value,
  as = "div",
  className = "",
  plainClassName = "",
}: {
  value: string;
  as?: "div" | "p" | "h2" | "h3" | "span";
  className?: string;
  plainClassName?: string; // solo se aplica a texto simple (p. ej. whitespace-pre-line)
}) {
  if (isRich(value)) {
    return createElement(as, {
      className: `icad-rich ${className}`.trim(),
      dangerouslySetInnerHTML: { __html: richHtml(value) },
    });
  }
  return createElement(as, { className: `${className} ${plainClassName}`.trim() }, value);
}
