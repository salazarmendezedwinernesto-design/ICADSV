"use client";

import { useState } from "react";
import { useToast } from "./ui";

export function friendlyError(e: unknown): string {
  const err = e as { code?: string; message?: string };
  const code = err?.code ?? "";
  if (code.includes("permission-denied"))
    return "Tu cuenta no tiene permiso para guardar esto. Pide al pastor o al administrador que revise tus accesos.";
  if (code.includes("unavailable") || code.includes("network"))
    return "Sin conexion. Revisa tu internet e intenta de nuevo.";
  if (code.includes("resource-exhausted"))
    return "Se alcanzo el limite diario de Firebase. Intenta manana.";
  if (code.startsWith("auth/")) return "Tu sesion expiro. Vuelve a iniciar sesion.";
  if (e instanceof Error && !/firebase|firestore/i.test(e.message)) return e.message;
  return "No se pudo guardar. Intenta de nuevo.";
}

// Ejecuta una accion de guardado y avisa si salio bien o mal.
export function useSave() {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function run(
    fn: () => Promise<void>,
    okText = "Cambios guardados",
  ): Promise<boolean> {
    setBusy(true);
    try {
      await fn();
      toast(okText, "ok");
      return true;
    } catch (e) {
      toast(friendlyError(e), "error");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { run, busy };
}
