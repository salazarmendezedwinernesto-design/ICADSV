"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { getAuthClient } from "@/lib/firebase/client";
import { Button } from "./ui";

function authMessage(code: string): string {
  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found") ||
    code.includes("invalid-email")
  )
    return "Correo o contraseña incorrectos.";
  if (code.includes("too-many-requests"))
    return "Demasiados intentos. Espera unos minutos e intenta de nuevo.";
  if (code.includes("network")) return "Sin conexión. Revisa tu internet.";
  return "No se pudo iniciar sesión. Intenta de nuevo.";
}

const field =
  "w-full rounded-lg border border-white/10 bg-black/40 py-3 pl-11 pr-4 text-sm text-white outline-none transition-all focus:border-[#E11D2E] focus:ring-2 focus:ring-[#E11D2E]/25";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError("");
    setInfo("");
    try {
      const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      await mod.signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(authMessage((err as { code?: string }).code ?? ""));
      setPending(false);
    }
  }

  async function reset() {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Escribe tu correo para enviarte el enlace.");
      return;
    }
    try {
      const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      await mod.sendPasswordResetEmail(auth, email.trim());
      setInfo("Si el correo está registrado, te enviamos un enlace para cambiar la contraseña.");
    } catch {
      setInfo("Si el correo está registrado, te enviamos un enlace para cambiar la contraseña.");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0A0A0A] px-4">
      <motion.div
        className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-[#E11D2E]/20 blur-[130px]"
        animate={{ opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="relative w-full max-w-md"
      >
        <div className="absolute -top-3 -left-3 h-full w-full rounded-2xl border-2 border-[#E11D2E]" />
        <div className="relative rounded-2xl border border-white/10 bg-[#111] p-8 shadow-2xl">
          <Image
            src="/assets/media/crew-logo.png"
            alt="ICAD Crew"
            width={300}
            height={300}
            className="mx-auto h-40 w-40 object-contain"
            preload
          />
          <h1 className="mt-2 text-center text-xs font-bold uppercase tracking-[6px] text-white/70">
            Panel de Media
          </h1>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60"
              >
                Correo
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  id="email"
                  type="email"
                  required
                  autoFocus
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-xs font-bold uppercase tracking-[2px] text-white/60"
              >
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  id="password"
                  type={show ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${field} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 transition-colors hover:text-white"
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <AnimatePresence>
              {(error || info) && (
                <motion.p
                  key={error || info}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className={`overflow-hidden text-sm ${error ? "text-[#ff6b78]" : "text-emerald-400"}`}
                  role="alert"
                >
                  {error || info}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" loading={pending} className="w-full">
              Entrar
            </Button>

            <button
              type="button"
              onClick={reset}
              className="block w-full text-center text-xs text-white/40 underline transition-colors hover:text-white"
            >
              Olvidé mi contraseña
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
