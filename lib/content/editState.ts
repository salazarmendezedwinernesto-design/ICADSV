"use client";

// Estado global del "modo edicion" (quien esta editando y que paginas puede
// tocar). Los visitantes normales nunca activan esto.

import { useSyncExternalStore } from "react";
import type { PageId } from "./registry";

export interface EditState {
  active: boolean;
  allowed: ReadonlySet<PageId>;
}

const OFF: EditState = { active: false, allowed: new Set() };
let state: EditState = OFF;
const listeners = new Set<() => void>();

export function setEditState(next: EditState) {
  state = next;
  listeners.forEach((l) => l());
}

export const getEditState = () => state;

export function useEditState(): EditState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    () => state,
    () => OFF,
  );
}
