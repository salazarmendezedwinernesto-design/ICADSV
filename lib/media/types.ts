// Tipos compartidos del ministerio de Media.

export type Platform = "youtube" | "facebook";

export interface LiveConfig {
  isLive: boolean; // interruptor de la transmision
  title: string;
  youtubeUrl: string;
  facebookUrl: string;
  primary: Platform; // plataforma que se muestra primero
  // true: el boton "Ver transmision en vivo" aparece en el servicio del dia (Inicio -> Servicios)
  // y se ocultan los mensajes "Culto finalizado" / "Faltan...". false: culto fuera de horario.
  showInSchedule: boolean;
  liveSince: number; // momento (ms) en que se activo la transmision
  updatedAt: number;
}

export interface Channels {
  youtubeChannelUrl: string;
  facebookPageUrl: string;
}

export interface Transmission {
  id: string;
  title: string;
  date: string; // AAAA-MM-DD
  program: string; // nombre del programa (texto libre, se escribe en el panel)
  platform: Platform;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  date: string; // AAAA-MM-DD
  image: string; // foto comprimida (data URL), puede ir vacia
}

export interface GalleryPhoto {
  id: string;
  src: string; // foto comprimida (data URL)
  caption: string;
  createdAt: number;
}

// Estado ya procesado que usan los componentes publicos.
export interface PublicLive {
  isLive: boolean;
  title: string;
  youtubeUrl: string;
  facebookUrl: string;
  primary: Platform;
  openUrl: string; // a donde lleva el boton "En vivo"
}
