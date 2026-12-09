// Texto con formato (negrita, color, tipografia, tamano, parrafos, listas).
//
// Un texto se guarda como texto simple, o como HTML con el prefijo RICH cuando
// tiene formato o varios parrafos. El HTML se limpia SIEMPRE (al guardar y al
// mostrar) con una lista cerrada de etiquetas y estilos: nunca se muestra HTML
// sin pasar por sanitizeRich.

export const RICH = "<!--rich-->";

export const isRich = (s: string | null | undefined): s is string =>
  typeof s === "string" && s.startsWith(RICH);

// Tamanos que ofrece el editor. "inherit" = el tamano original de la pagina.
export const SIZE_OPTIONS: { label: string; css: string }[] = [
  { label: "Pequeño", css: "0.875rem" },
  { label: "Mediano", css: "clamp(1.25rem, 3vw, 1.5rem)" },
  { label: "Grande", css: "clamp(1.5rem, 4vw, 2.25rem)" },
  { label: "Muy grande", css: "clamp(2rem, 6vw, 3.5rem)" },
  { label: "Enorme", css: "clamp(2.5rem, 9vw, 5rem)" },
  { label: "Tamaño original", css: "inherit" },
];

// Tipografias disponibles (todas del sistema: no se descarga nada).
export const FONT_OPTIONS: { label: string; name: string; stack: string }[] = [
  { label: "Moderna", name: "Arial", stack: "Arial, Helvetica, sans-serif" },
  { label: "Clásica", name: "Georgia", stack: 'Georgia, "Times New Roman", serif' },
  { label: "Redondeada", name: "Trebuchet MS", stack: '"Trebuchet MS", "Segoe UI", sans-serif' },
  { label: "Ancha", name: "Verdana", stack: "Verdana, Geneva, sans-serif" },
  { label: "Máquina de escribir", name: "Courier New", stack: '"Courier New", monospace' },
  { label: "Fuerte", name: "Impact", stack: 'Impact, "Arial Black", sans-serif' },
  { label: "Manuscrita", name: "Brush Script MT", stack: '"Brush Script MT", "Segoe Script", cursive' },
  { label: "Igual que el sitio", name: "inherit", stack: "inherit" },
];

const FONT_BY_NAME: Record<string, string> = Object.fromEntries(
  FONT_OPTIONS.map((f) => [f.name.toLowerCase(), f.stack]),
);
FONT_BY_NAME["times new roman"] = '"Times New Roman", Times, serif';

// Tamano de la etiqueta <font size=n> (la usa el navegador al dar formato).
const FONT_SIZE_ATTR: Record<string, string> = {
  "1": "0.75rem",
  "2": "0.875rem",
  "3": "1rem",
  "4": SIZE_OPTIONS[1].css,
  "5": SIZE_OPTIONS[2].css,
  "6": SIZE_OPTIONS[3].css,
  "7": SIZE_OPTIONS[4].css,
};

const ALLOWED = new Set(["B", "STRONG", "I", "EM", "U", "S", "BR", "P", "DIV", "SPAN", "UL", "OL", "LI", "FONT"]);
// Estas etiquetas se descartan con todo su contenido.
const DROP = new Set([
  "SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED", "NOSCRIPT", "TEMPLATE", "SVG", "MATH",
  "FORM", "INPUT", "TEXTAREA", "SELECT", "BUTTON", "LINK", "META", "IMG", "VIDEO", "AUDIO", "CANVAS",
]);

const COLOR_RE =
  /^(#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}(\.\d+)?%?\s*(,\s*\d{1,3}(\.\d+)?%?\s*){2,3}\))$/i;
const NUM_SIZE_RE = /^(\d{1,3}(\.\d+)?)(px|em|rem|%)$/;
const CLAMP_RE = /^clamp\(\d{1,2}(\.\d+)?rem, \d{1,2}(\.\d+)?vw, \d{1,2}(\.\d+)?rem\)$/;
const SIZE_KEYWORDS = new Set([
  "xx-small", "x-small", "small", "medium", "large", "x-large", "xx-large", "xxx-large", "smaller", "larger",
]);

function okSize(v: string): boolean {
  const s = v.trim().toLowerCase();
  if (s === "inherit" || SIZE_KEYWORDS.has(s)) return true;
  if (CLAMP_RE.test(s)) return true;
  const m = s.match(NUM_SIZE_RE);
  if (!m) return false;
  const n = parseFloat(m[1]);
  return m[3] === "px" ? n <= 200 : m[3] === "%" ? n <= 600 : n <= 10;
}

function cleanStyle(style: string): string {
  const out: string[] = [];
  for (const decl of style.split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const val = decl.slice(i + 1).trim();
    switch (prop) {
      case "color":
        if (COLOR_RE.test(val)) out.push(`color: ${val}`);
        break;
      case "font-size":
        if (okSize(val)) out.push(`font-size: ${val.toLowerCase()}`);
        break;
      case "font-family": {
        const first = val.split(",")[0].replace(/["']/g, "").trim().toLowerCase();
        if (FONT_BY_NAME[first]) out.push(`font-family: ${FONT_BY_NAME[first]}`);
        break;
      }
      case "font-weight":
        if (/^(normal|bold|bolder|lighter|[1-9]00)$/.test(val)) out.push(`font-weight: ${val}`);
        break;
      case "font-style":
        if (/^(normal|italic)$/.test(val)) out.push(`font-style: ${val}`);
        break;
      case "text-decoration":
      case "text-decoration-line": {
        const first = val.split(/\s+/)[0];
        if (/^(underline|line-through|none)$/.test(first)) out.push(`text-decoration: ${first}`);
        break;
      }
      case "text-align":
        if (/^(left|center|right|justify)$/.test(val)) out.push(`text-align: ${val}`);
        break;
    }
  }
  return out.join("; ");
}

export const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// HTML -> texto plano, sin necesitar el DOM.
export function htmlToPlain(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function sanitizeRich(html: string): string {
  if (typeof document === "undefined") {
    return escapeHtml(htmlToPlain(html)).replace(/\n/g, "<br>");
  }
  const tpl = document.createElement("template"); // inerte: no ejecuta ni carga nada
  tpl.innerHTML = html.replace(RICH, "");
  const out = document.createElement("div");

  const walk = (src: ParentNode, dst: Node) => {
    src.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        dst.appendChild(document.createTextNode(n.textContent ?? ""));
        return;
      }
      if (n.nodeType !== 1) return;
      const el = n as HTMLElement;
      const tag = el.tagName.toUpperCase();
      if (DROP.has(tag)) return;
      if (!ALLOWED.has(tag)) {
        walk(el, dst); // etiqueta desconocida: se queda solo el texto
        return;
      }
      let target: HTMLElement;
      if (tag === "FONT") {
        target = document.createElement("span");
        const parts: string[] = [];
        const color = el.getAttribute("color");
        const face = el.getAttribute("face");
        const size = el.getAttribute("size");
        if (color) parts.push(`color: ${color}`);
        if (face) parts.push(`font-family: ${face}`);
        if (size && FONT_SIZE_ATTR[size]) parts.push(`font-size: ${FONT_SIZE_ATTR[size]}`);
        const css = cleanStyle(parts.join("; "));
        if (css) target.setAttribute("style", css);
      } else {
        target = document.createElement(tag.toLowerCase());
        const st = el.getAttribute("style");
        if (st) {
          const css = cleanStyle(st);
          if (css) target.setAttribute("style", css);
        }
      }
      walk(el, target);
      dst.appendChild(target);
    });
  };
  walk(tpl.content, out);
  return out.innerHTML;
}

// Lo que se muestra dentro del editor para un texto guardado.
export function toEditableHtml(value: string): string {
  return isRich(value)
    ? sanitizeRich(value.slice(RICH.length))
    : escapeHtml(value).replace(/\n/g, "<br>");
}

// Para mostrar al publico (siempre limpio).
export const richHtml = (value: string) => sanitizeRich(value.slice(RICH.length));

export const richToPlain = (value: string) =>
  htmlToPlain(isRich(value) ? value.slice(RICH.length) : value);

// Convierte lo escrito en el editor en lo que se guarda: texto simple si no
// tiene formato, o HTML limpio con prefijo RICH si lo tiene. "" = vacio.
export function encodeFromElement(el: HTMLElement, allowRich = true): string {
  const text = (el.textContent ?? "").replace(/\u00a0/g, " ");
  if (text.trim() === "") return "";
  if (!allowRich) return text.replace(/\s*\n+\s*/g, " ").trim();
  const html = sanitizeRich(el.innerHTML).replace(/(<br\s*\/?>|<p>\s*<\/p>|<div>\s*<\/div>)+$/gi, "");
  if (!/<[a-z]/i.test(html)) return text;
  return RICH + html;
}
