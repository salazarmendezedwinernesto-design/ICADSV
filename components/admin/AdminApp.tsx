"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { getAuthClient } from "@/lib/firebase/client";
import { bootstrapOwner, getProfile } from "@/lib/content/admin-api";
import type { UserProfile } from "@/lib/auth/access";
import AdminLogin from "./AdminLogin";
import AdminShell from "./AdminShell";

// Cubre toda la pantalla para que el panel no muestre el menu ni el pie del sitio.
function Frame({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return <div className="icad-admin fixed inset-0 z-[1000] overflow-y-auto bg-[#0A0A0A]">{children}</div>;
}

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.6, repeat: Infinity }}>
        <Image src="/admin/llama.png" alt="ICAD" width={160} height={160} className="h-24 w-24 object-contain" preload />
      </motion.div>
    </div>
  );
}

type State =
  | { status: "checking" }
  | { status: "out" }
  | { status: "denied"; email: string; reason: "rules" | "no-profile" | "inactive"; detail?: string }
  | { status: "in"; profile: UserProfile };

export default function AdminApp() {
  const [state, setState] = useState<State>({ status: "checking" });

  useEffect(() => {
    let cancelled = false;
    let unsub: () => void = () => undefined;
    (async () => {
      const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      if (cancelled) return;
      unsub = mod.onAuthStateChanged(auth, async (u) => {
        if (!u?.email) {
          setState({ status: "out" });
          return;
        }
        setState({ status: "checking" });
        try {
          let profile = await getProfile(u.email);
          if (!profile) profile = await bootstrapOwner(u.email); // solo funciona para las cuentas de las reglas
          if (cancelled) return;
          if (profile && profile.active) {
            setState({ status: "in", profile });
          } else {
            setState({ status: "denied", email: u.email, reason: profile ? "inactive" : "no-profile" });
          }
        } catch (err) {
          // Lo habitual: las reglas de Firestore nuevas aun no estan publicadas.
          console.error("Error al leer el perfil:", err);
          const e = err as { code?: string; message?: string };
          if (!cancelled)
            setState({
              status: "denied",
              email: u.email,
              reason: "rules",
              detail: e.code ?? e.message ?? "desconocido",
            });
        }
      });
    })();
    return () => {
      cancelled = true;
      unsub();
    };
  }, []);

  async function logout() {
    const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
    await mod.signOut(auth);
  }

  if (state.status === "checking")
    return (
      <Frame>
        <Splash />
      </Frame>
    );
  if (state.status === "out")
    return (
      <Frame>
        <AdminLogin />
      </Frame>
    );
  if (state.status === "denied")
    return (
      <Frame>
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 font-sans text-center text-white">
          <h1 className="text-2xl font-extrabold">Sin acceso</h1>
          <p className="max-w-md text-sm text-white/60">
            La cuenta <span className="font-semibold text-white">{state.email}</span> no tiene permisos para editar el
            sitio.
          </p>
          <p className="max-w-md text-xs leading-relaxed text-white/40">
            {state.reason === "rules" &&
              "Firebase rechazó la lectura de tu perfil: lo más probable es que las reglas de Firestore nuevas (archivo firestore.rules) aún no estén publicadas. Publícalas con “firebase deploy --only firestore:rules” o pégalas en Firestore → Reglas → Publicar, y recarga."}
            {state.reason === "rules" && state.detail && (
              <span className="mt-3 block font-mono text-white/60">Detalle técnico: {state.detail}</span>
            )}
            {state.reason === "no-profile" &&
              "Tu cuenta existe, pero todavía no tiene permisos. Pídele al administrador que entre a “Usuarios y accesos”, use “Dar acceso a una cuenta que ya existe” y escriba este correo (elige “Pastor” si es la cuenta del pastor). Después recarga esta página."}
            {state.reason === "inactive" &&
              "Tu acceso está desactivado. Pide al pastor o al administrador que lo reactive."}
          </p>
          <button onClick={logout} className="rounded-lg border border-white/20 px-6 py-3 text-xs font-bold uppercase tracking-[2px] hover:bg-white/10">
            Cerrar sesión
          </button>
        </div>
      </Frame>
    );
  return (
    <Frame>
      <AdminShell profile={state.profile} onLogout={logout} />
    </Frame>
  );
}
