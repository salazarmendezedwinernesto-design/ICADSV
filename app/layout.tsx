import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { HeaderSwitch } from "@/components/icad/HeaderSwitch";
import { Footer } from "@/components/icad/footer";
import { EditProvider } from "@/components/site-editor/EditProvider";
import "./globals.css";

export async function generateMetadata() {
  const t = await getTranslations({ locale: "es", namespace: "app.metadata" });

  return {
    title: t("title"),
    description: t("description"),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const messages = await getMessages({ locale: "es" });

  return (
    <html lang="es">
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={messages} locale="es">
          <EditProvider>
            <div className="relative min-h-full flex flex-col">
              <HeaderSwitch />
              <main>{children}</main>
              <Footer />
            </div>
          </EditProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
