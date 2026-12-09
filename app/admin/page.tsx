import type { Metadata } from "next";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "Administración | ICAD",
  robots: { index: false, follow: false },
};

// Pagina estatica: el inicio de sesion y los datos se manejan en el navegador con Firebase.
export default function AdminPage() {
  return <AdminApp />;
}
