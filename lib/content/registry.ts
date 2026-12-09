// Registro de las paginas editables del sitio.
//
// Los TEXTOS no se listan aqui uno por uno: todo lo que existe en
// messages/es.json bajo el prefijo de una pagina se puede editar desde el
// panel. Aqui solo se declaran las FOTOS, GALERIAS y ENLACES, que viven dentro
// de los componentes, y los nombres amigables de cada seccion.

export type PageId =
  | "general"
  | "home"
  | "exploradores"
  | "misioneritas"
  | "edc"
  | "escuelaBiblica"
  | "media";

export interface ImageSlot {
  key: string; // "seccion.nombre", unico dentro de la pagina
  section: string;
  label: string;
  fallback: string; // foto que trae el sitio por defecto
  transparent?: boolean; // logos/emblemas: conservan fondo transparente
  hint?: string;
}

export interface GallerySlot {
  key: string;
  section: string;
  label: string;
  defaults: string[]; // fotos que trae el sitio por defecto
  hint?: string;
}

export interface LinkSlot {
  key: string;
  section: string;
  label: string;
  fallback: string;
  hint?: string;
}

export interface PageDef {
  id: PageId;
  label: string;
  description: string;
  route: string; // para el boton "Ver pagina"
  prefixes: string[]; // prefijos de messages/es.json que pertenecen a la pagina
  hiddenPrefixes: string[]; // textos que existen pero no se muestran en el panel
  sectionLabels: Record<string, string>;
  images: ImageSlot[];
  galleries: GallerySlot[];
  links: LinkSlot[];
}

// Valores originales de enlaces que antes estaban fijos en el codigo.
export const DEFAULT_BANNER_VIDEO = "/assets/iglesia.mp4";
export const DEFAULT_MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d10950.89279580247!2d-89.71087829961242!3d13.974970080708948!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8f6294cddfc5abe1%3A0x880d30f070e261e5!2sIglesia%20Canaan%2C%20Asambleas%20de%20Dios!5e0!3m2!1ses!2ssv!4v1773615075628!5m2!1ses!2ssv";
export const MAP_EMBED_PREFIX = "https://www.google.com/maps/";

const bannerVideo = (): LinkSlot => ({
  key: "banner.video",
  section: "banner",
  label: "Video de fondo del banner",
  fallback: DEFAULT_BANNER_VIDEO,
  hint: "Enlace directo a un video .mp4 (https://...) o una ruta del sitio como /assets/iglesia.mp4. Si lo dejas vacío se usa el video original.",
});

const ministerioIcon = (
  key: string,
  label: string,
  file: string,
): ImageSlot => ({
  key: `ministerios.${key}`,
  section: "ministerios",
  label,
  fallback: `/assets/ministries/${file}`,
  transparent: true,
});

const servicioFoto = (
  key: string,
  label: string,
  file: string,
): ImageSlot => ({
  key: `servicios.${key}`,
  section: "servicios",
  label,
  fallback: `/assets/${file}`,
});

export const PAGES: PageDef[] = [
  {
    id: "home",
    label: "Inicio",
    description: "Página principal del sitio.",
    route: "/",
    prefixes: ["app.index"],
    hiddenPrefixes: [
      "app.index.btnVerMas",
      "app.index.bienvenidaPrincipal",
    ],
    sectionLabels: {
      banner: "Banner principal",
      descripcion: "Bienvenida",
      servicios: "Servicios (horarios, conteo y mensajes)",
      ministerios: "Nuestros ministerios",
      ubicacion: "Ubicación",
    },
    images: [
      {
        key: "banner.logo",
        section: "banner",
        label: "Logo del banner",
        fallback: "/assets/iglesia.png",
        transparent: true,
      },
      {
        key: "descripcion.fachada",
        section: "descripcion",
        label: "Foto de la iglesia",
        fallback: "/assets/fachadaiglesia.jpg",
      },
      servicioFoto("lunes", "Foto del lunes", "cuervos3.jpg"),
      servicioFoto("martes", "Foto del martes", "cmf1.jpg"),
      servicioFoto("miercoles", "Foto del miércoles", "Oracion.jpg"),
      servicioFoto("jueves", "Foto del jueves", "Fraternidad_1.jpg"),
      servicioFoto("viernes", "Foto del viernes", "Biblia_1.jpg"),
      servicioFoto("sabado", "Foto del sábado", "jovenes_2.jpg"),
      servicioFoto("domingo", "Foto del domingo", "Culto_General_1.jpg"),
      ministerioIcon("exploradoresDelRey", "Exploradores del Rey", "exploradores.png"),
      ministerioIcon("misioneritas", "Misioneritas", "Misioneritas.png"),
      ministerioIcon("escuelaBiblica", "Escuela Bíblica", "escuela-biblica.png"),
      ministerioIcon("fraternidadDeVarones", "Fraternidad de Varones", "fraternidad-de-varones.png"),
      ministerioIcon("concilioMisioneroFemenil", "Concilio Misionero Femenil", "CMF.png"),
      ministerioIcon("misiones", "Misiones", "misiones.png"),
      ministerioIcon("embajadoresDeCristo", "Embajadores de Cristo", "edc.jpg"),
    ],
    galleries: [],
    links: [
      bannerVideo(),
      {
        key: "ubicacion.mapa",
        section: "ubicacion",
        label: "Mapa de Google (enlace para insertar)",
        fallback: DEFAULT_MAP_EMBED,
        hint: "En Google Maps: Compartir → Insertar un mapa → copia solo la dirección que aparece en src=\"...\" (empieza con https://www.google.com/maps/embed).",
      },
    ],
  },
  {
    id: "exploradores",
    label: "Exploradores del Rey",
    description: "Ministerio de Nuevas Generaciones para niños y jóvenes.",
    route: "/explopage/",
    prefixes: ["app.explopage"],
    hiddenPrefixes: [],
    sectionLabels: {
      banner: "Banner principal",
      hero: "Presentación",
      codigoHonor: "Código de honor",
      significadoEmblema: "Significado del emblema",
      programaEdades: "Programa por edades",
      uneteExplo: "Únete",
    },
    images: [
      {
        key: "banner.logo",
        section: "banner",
        label: "Logo del banner",
        fallback: "/assets/ministries/exploradores.png",
        transparent: true,
      },
      {
        key: "hero.foto",
        section: "hero",
        label: "Foto de presentación",
        fallback: "/assets/cuervos3.jpg",
      },
      {
        key: "significadoEmblema.emblema",
        section: "significadoEmblema",
        label: "Emblema",
        fallback: "/assets/ministries/exploradores.png",
        transparent: true,
      },
      ...(
        [
          ["navegantes", "Navegantes", "navegantes.png"],
          ["pioneros", "Pioneros", "pioneros.png"],
          ["seguidoresDeLaSenda", "Seguidores de la Senda", "seguidores-senda.png"],
          ["exploradores", "Exploradores", "exploradores.png"],
          ["senoritas", "Señoritas", "senoritas.png"],
        ] as const
      ).map(
        ([key, label, file]): ImageSlot => ({
          key: `programaEdades.${key}`,
          section: "programaEdades",
          label: `Logo de ${label}`,
          fallback: `/assets/programas/${file}`,
          transparent: true,
        }),
      ),
    ],
    galleries: [
      {
        key: "uneteExplo.fotos",
        section: "uneteExplo",
        label: "Carrusel de fotos",
        defaults: [
          "/assets/ninos/Cuervos1.jpg",
          "/assets/ninos/cuervos2.jpg",
          "/assets/ninos/cuervos3.jpg",
          "/assets/ninos/cuervos5.jpg",
          "/assets/ninos/cuervos6.jpg",
          "/assets/ninos/cuervos8.jpg",
        ],
      },
    ],
    links: [
      bannerVideo(),
      {
        key: "uneteExplo.whatsapp",
        section: "uneteExplo",
        label: "Enlace del botón de WhatsApp",
        fallback: "",
        hint: "Ejemplo: https://wa.me/50312345678 (código de país + número, sin espacios). Si lo dejas vacío, el botón no hace nada.",
      },
    ],
  },
  {
    id: "misioneritas",
    label: "Misioneritas",
    description: "Ministerio para niñas y señoritas.",
    route: "/nuevas-generaciones/misioneritas/",
    prefixes: ["app.misioneritas"],
    hiddenPrefixes: ["app.misioneritas.titulo"],
    sectionLabels: {
      banner: "Banner principal",
      hero: "Presentación",
      divisiones: "Divisiones",
      promesas: "Promesas",
      codigoLema: "Código y lema",
      impacto: "Impacto",
      unete: "Únete",
    },
    images: [
      {
        key: "banner.logo",
        section: "banner",
        label: "Logo del banner",
        fallback: "/assets/ministries/Misioneritas.png",
        transparent: true,
      },
      {
        key: "hero.foto",
        section: "hero",
        label: "Foto de presentación",
        fallback: "/assets/ninos/misioneritas1.jpg",
      },
    ],
    galleries: [
      {
        key: "unete.fotos",
        section: "unete",
        label: "Carrusel de fotos",
        defaults: [
          "/assets/ninos/misioneritas1.jpg",
          "/assets/ninos/misioneritas 3.jpeg",
          "/assets/ninos/misioneritas 4.jpeg",
          "/assets/ninos/misioneritas 5.jpeg",
          "/assets/ninos/misioneritas 6.jpeg",
          "/assets/ninos/misioneritas 7.jpeg",
          "/assets/ninos/misioneritas 8.jpeg",
        ],
      },
    ],
    links: [
      bannerVideo(),
      {
        key: "unete.whatsapp",
        section: "unete",
        label: "Enlace del botón de WhatsApp",
        fallback: "",
        hint: "Ejemplo: https://wa.me/50312345678 (código de país + número, sin espacios). Si lo dejas vacío, el botón no hace nada.",
      },
    ],
  },
  {
    id: "edc",
    label: "Embajadores de Cristo",
    description: "Ministerio de jóvenes (Jóvenes ICAD).",
    route: "/EDC/",
    prefixes: ["app.edc"],
    hiddenPrefixes: [],
    sectionLabels: {
      banner: "Banner principal",
      quienesSomos: "Quiénes somos",
      actividades: "Actividades",
      galeria: "Galería",
      unete: "Únete",
    },
    images: [
      {
        key: "banner.logo",
        section: "banner",
        label: "Logo del banner",
        fallback: "/assets/ministries/edc.png",
        transparent: true,
      },
      {
        key: "quienesSomos.foto",
        section: "quienesSomos",
        label: "Foto de “Quiénes somos”",
        fallback: "/assets/jovenes/jovenes 0.jpg",
      },
      {
        key: "unete.foto",
        section: "unete",
        label: "Foto de “Únete”",
        fallback: "/assets/jovenes/jovenes 8.jpg",
      },
    ],
    galleries: [
      {
        key: "galeria.fotos",
        section: "galeria",
        label: "Fotos de la galería",
        defaults: [
          "/assets/jovenes/jovenes 1.jpg",
          "/assets/jovenes/jovenes 2.jpg",
          "/assets/jovenes/jovenes 3.jpg",
          "/assets/jovenes/jovenes 4.jpg",
          "/assets/jovenes/Jovenes 5.jpg",
          "/assets/jovenes/jovenes 6.jpg",
          "/assets/jovenes/jovenes 7.jpg",
          "/assets/jovenes/jovenes 9.jpg",
          "/assets/jovenes/jovenes 10.jpg",
          "/assets/jovenes/jovenes 12.jpg",
        ],
      },
    ],
    links: [
      bannerVideo(),
      {
        key: "unete.instagram",
        section: "unete",
        label: "Enlace del botón de Instagram",
        fallback:
          "https://www.instagram.com/jovenes_icad?igsh=MTdoZDcyeHIxbmV3aw==",
      },
    ],
  },
  {
    id: "escuelaBiblica",
    label: "Escuela Bíblica",
    description: "Ministerio de enseñanza bíblica dominical.",
    route: "/escuelaBiblica/",
    prefixes: ["app.escuelaBiblica"],
    // La seccion “unete” existe en los textos pero la pagina no la muestra.
    hiddenPrefixes: ["app.escuelaBiblica.unete"],
    sectionLabels: {
      banner: "Banner principal",
      hero: "Presentación",
      queEncontraras: "¿Qué encontrarás?",
      clasesPorEdad: "Clases por edades",
      galeria: "Galería",
    },
    images: [
      {
        key: "banner.logo",
        section: "banner",
        label: "Logo del banner",
        fallback: "/assets/ministries/escuela-biblica.png",
        transparent: true,
      },
      {
        key: "hero.foto",
        section: "hero",
        label: "Foto de presentación",
        fallback: "/assets/ninos/maestros.jpeg",
      },
    ],
    galleries: [
      {
        key: "galeria.fotos",
        section: "galeria",
        label: "Fotos de la galería",
        defaults: [
          "/assets/ninos/escuela1.jpeg",
          "/assets/ninos/escuela2.jpeg",
          "/assets/ninos/escuela3.jpeg",
          "/assets/ninos/escuela4.jpeg",
          "/assets/ninos/escuela5.jpeg",
          "/assets/ninos/escuela7.jpeg",
          "/assets/ninos/escuela8.jpeg",
          "/assets/ninos/escuela9.jpeg",
          "/assets/ninos/escuela10.jpeg",
          "/assets/ninos/escuela11.jpeg",
          "/assets/ninos/escuela12.jpeg",
          "/assets/ninos/escuela13.jpeg",
          "/assets/ninos/escuela14.jpeg",
          "/assets/ninos/escuela15.jpeg",
          "/assets/ninos/escuela16.jpeg",
          "/assets/ninos/escuela17.jpeg",
          "/assets/ninos/escuela18.jpeg",
        ],
      },
    ],
    links: [bannerVideo()],
  },
  {
    id: "media",
    label: "Media",
    description: "Ministerio de multimedia y transmisiones.",
    route: "/media/",
    prefixes: ["app.media"],
    // Estas secciones existen en los textos pero la pagina no las muestra
    // (o sus textos los maneja el panel de transmisiones).
    hiddenPrefixes: [
      "app.media.metadata",
      "app.media.hero",
      "app.media.join",
      "app.media.marquee",
      "app.media.live.dias",
      "app.media.live.horas",
      "app.media.live.min",
      "app.media.live.seg",
    ],
    sectionLabels: {
      live: "Transmisión en vivo",
      archive: "Transmisiones anteriores",
      about: "Quiénes somos",
      projects: "Proyectos",
      gallery: "Galería",
    },
    images: [
      {
        key: "about.foto",
        section: "about",
        label: "Foto del equipo",
        fallback: "/assets/media/equipo.jpg",
      },
    ],
    galleries: [],
    links: [bannerVideo()],
  },
  {
    id: "general",
    label: "Menú y pie de página",
    description: "Textos del menú, datos de contacto y redes sociales que se ven en todo el sitio.",
    route: "/",
    prefixes: ["app.nav", "app.footer"],
    hiddenPrefixes: ["app.nav.toggleMenu", "app.nav.irAPaginaPrincipal"],
    sectionLabels: {
      nav: "Menú de navegación",
      footer: "Pie de página",
      redes: "Redes sociales",
    },
    images: [],
    galleries: [],
    links: [
      {
        key: "nav.logoLink",
        section: "nav",
        label: "Enlace del logo AD (esquina superior izquierda)",
        fallback: "https://ceadsv.org/",
      },
      {
        key: "footer.desarrollador",
        section: "footer",
        label: "Enlace del nombre del desarrollador (pie de página)",
        fallback: "https://www.facebook.com/share/1LoBJ8jyPu/",
      },
      {
        key: "redes.facebook",
        section: "redes",
        label: "Facebook",
        fallback:
          "https://www.facebook.com/p/Iglesia-Cana%C3%A1n-El-Refugio-100064516218929/",
      },
      {
        key: "redes.instagram",
        section: "redes",
        label: "Instagram",
        fallback: "https://www.instagram.com/canaan_.er?igsh=MXR1bWkxbDExNzZ3Ng==",
      },
      {
        key: "redes.tiktok",
        section: "redes",
        label: "TikTok",
        fallback: "https://www.tiktok.com/@iglesia_.canaan?_r=1&_t=ZS-94inGjnj8MK",
      },
      {
        key: "redes.whatsapp",
        section: "redes",
        label: "WhatsApp",
        fallback: "https://wa.me/503",
        hint: "Ejemplo: https://wa.me/50312345678 (código de país + número, sin espacios).",
      },
    ],
  },
];

export const PAGE_BY_ID: Record<PageId, PageDef> = Object.fromEntries(
  PAGES.map((p) => [p.id, p]),
) as Record<PageId, PageDef>;

export const isPageId = (v: unknown): v is PageId =>
  typeof v === "string" && v in PAGE_BY_ID;

const matchesPrefix = (key: string, prefix: string) =>
  key === prefix || key.startsWith(prefix + ".");

// A que pagina pertenece un namespace de traduccion (p. ej. "app.explopage.hero").
export function pageOfNamespace(namespace: string): PageId | null {
  for (const page of PAGES) {
    if (page.prefixes.some((p) => matchesPrefix(namespace, p))) return page.id;
  }
  return null;
}

export function isHiddenText(page: PageDef, fullKey: string): boolean {
  return page.hiddenPrefixes.some((p) => matchesPrefix(fullKey, p));
}

// Que pagina del panel corresponde a una ruta del sitio (null si ninguna).
export function pageOfPath(pathname: string): PageId | null {
  const p = (pathname.replace(/\/+$/, "") || "/").toLowerCase();
  if (p === "/") return "home";
  for (const page of PAGES) {
    if (page.id === "general" || page.id === "home") continue;
    const r = page.route.replace(/\/+$/, "").toLowerCase();
    if (p === r || p.startsWith(r + "/")) return page.id;
  }
  return null;
}
