"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getDb } from "@/lib/firebase/client";
import {
  defaultChannels,
  defaultLive,
  isLiveActive,
  toPublicLive,
} from "@/lib/media/live";
import type {
  Channels,
  GalleryPhoto,
  LiveConfig,
  Project,
  PublicLive,
  Transmission,
} from "@/lib/media/types";

export interface MediaState {
  live: LiveConfig;
  liveActive: boolean;
  channels: Channels;
  transmissions: Transmission[];
  projects: Project[];
  gallery: GalleryPhoto[];
  ready: boolean;
}

const initialState = (): MediaState => ({
  live: defaultLive(),
  liveActive: false,
  channels: defaultChannels(),
  transmissions: [],
  projects: [],
  gallery: [],
  ready: false,
});

// Escucha Firestore en tiempo real. Con withCollections en false solo se
// leen el estado de la transmision y los canales (lo que necesita el inicio).
export function useMediaState(withCollections: boolean): MediaState {
  const [state, setState] = useState<MediaState>(initialState);

  useEffect(() => {
    let cancelled = false;
    const unsubs: (() => void)[] = [];
    const pending = new Set<string>(
      withCollections
        ? ["live", "channels", "transmissions", "projects", "gallery"]
        : ["live", "channels"],
    );

    const markLoaded = (key: string) => {
      pending.delete(key);
      if (pending.size === 0) setState((s) => ({ ...s, ready: true }));
    };

    (async () => {
      try {
        const [db, fs] = await Promise.all([getDb(), import("firebase/firestore")]);
        if (cancelled) return;

        unsubs.push(
          fs.onSnapshot(
            fs.doc(db, "media", "live"),
            (snap) => {
              const live = { ...defaultLive(), ...(snap.data() as Partial<LiveConfig>) };
              setState((s) => ({
                ...s,
                live,
                liveActive: isLiveActive(live, Date.now()),
              }));
              markLoaded("live");
            },
            () => markLoaded("live"),
          ),
        );

        unsubs.push(
          fs.onSnapshot(
            fs.doc(db, "media", "channels"),
            (snap) => {
              const channels = {
                ...defaultChannels(),
                ...(snap.data() as Partial<Channels>),
              };
              setState((s) => ({ ...s, channels }));
              markLoaded("channels");
            },
            () => markLoaded("channels"),
          ),
        );

        if (withCollections) {
          unsubs.push(
            fs.onSnapshot(
              fs.collection(db, "transmissions"),
              (snap) => {
                const items = snap.docs
                  .map((d) => {
                    const data = d.data() as Partial<Transmission>;
                    return { ...(data as Omit<Transmission, "id">), program: data.program ?? "", id: d.id };
                  })
                  .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
                setState((s) => ({ ...s, transmissions: items }));
                markLoaded("transmissions");
              },
              () => markLoaded("transmissions"),
            ),
          );
          unsubs.push(
            fs.onSnapshot(
              fs.collection(db, "projects"),
              (snap) => {
                const items = snap.docs
                  .map((d) => ({ ...(d.data() as Omit<Project, "id">), id: d.id }))
                  .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
                setState((s) => ({ ...s, projects: items }));
                markLoaded("projects");
              },
              () => markLoaded("projects"),
            ),
          );
          unsubs.push(
            fs.onSnapshot(
              fs.collection(db, "gallery"),
              (snap) => {
                const items = snap.docs
                  .map((d) => ({ ...(d.data() as Omit<GalleryPhoto, "id">), id: d.id }))
                  .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
                setState((s) => ({ ...s, gallery: items }));
                markLoaded("gallery");
              },
              () => markLoaded("gallery"),
            ),
          );
        }
      } catch {
        // Sin conexion o Firebase no disponible: la pagina sigue funcionando vacia.
        if (!cancelled) setState((s) => ({ ...s, ready: true }));
      }
    })();

    return () => {
      cancelled = true;
      unsubs.forEach((u) => u());
    };
  }, [withCollections]);

  return state;
}

const MediaContext = createContext<MediaState>(initialState());

export function MediaDataProvider({ children }: { children: React.ReactNode }) {
  const state = useMediaState(true);
  return <MediaContext.Provider value={state}>{children}</MediaContext.Provider>;
}

export const useMedia = () => useContext(MediaContext);

// Estado de la transmision ya listo para mostrar.
export function useLive(): PublicLive {
  const { live, channels, liveActive } = useContext(MediaContext);
  return useMemo(
    () => toPublicLive(live, channels, liveActive),
    [live, channels, liveActive],
  );
}
