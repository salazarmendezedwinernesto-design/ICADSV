"use client";

import { createContext, useContext } from "react";
import type { PageId } from "@/lib/content/registry";
import type { PageDoc } from "@/lib/content/types";
import type { PickOptions, PickResult } from "./MediaPicker";

export interface EditApi {
  email: string;
  pageId: PageId | null; // pagina que se esta viendo ahora
  update: (pageId: PageId, fn: (d: PageDoc) => PageDoc) => void;
  pickMedia: (opts: PickOptions) => Promise<PickResult | null>;
}

export const EditContext = createContext<EditApi | null>(null);
export const useEditApi = () => useContext(EditContext);
