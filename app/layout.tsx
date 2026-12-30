import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import { MATERIA } from "@/lib/materia";
import { SCRIPT_TEMA } from "@/lib/tema";
import "./globals.css";
import "./estilo.css";

const urbanist = Urbanist({
  variable: "--font-urbanist",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: `Elizaveta | ${MATERIA}`,
  description: `Material de clase de ${MATERIA}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning es necesario porque el script de abajo puede
    // poner la clase "dark" antes de que React hidrate, y sin el avisaria de
    // que el DOM no coincide con lo que renderizo.
    <html lang="es" className={urbanist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>
        <div className="sitio">
          <div className="p-escena" aria-hidden />
          {children}
        </div>
      </body>
    </html>
  );
}
