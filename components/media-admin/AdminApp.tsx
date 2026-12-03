"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { getAuthClient } from "@/lib/firebase/client";
import AdminLogin from "./AdminLogin";
import AdminPanel from "./AdminPanel";

// Cubre toda la pantalla para que el panel no muestre el menu ni el pie de pagina del sitio.
function Frame({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  return (
    <div className="fixed inset-0 z-[1000] overflow-y-auto bg-[#0A0A0A]">{children}</div>
  );
}

export default function AdminApp() {
  // undefined = comprobando sesion, null = sin sesion
  const [user, setUser] = useState<{ email: string } | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    let unsub: () => void = () => undefined;
    (async () => {
      const [auth, mod] = await Promise.all([getAuthClient(), import("firebase/auth")]);
      if (cancelled) return;
      unsub = mod.onAuthStateChanged(auth, (u) =>
        setUser(u ? { email: u.email ?? "" } : null),
      );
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

  if (user === undefined) {
    return (
      <Frame>
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0A]">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        >
          <Image
            src="/assets/media/crew-logo.png"
            alt="ICAD Crew"
            width={160}
            height={160}
            className="h-32 w-32 object-contain"
            preload
          />
        </motion.div>
      </div>
      </Frame>
    );
  }

  if (!user)
    return (
      <Frame>
        <AdminLogin />
      </Frame>
    );
  return (
    <Frame>
      <AdminPanel email={user.email} onLogout={logout} />
    </Frame>
  );
}
