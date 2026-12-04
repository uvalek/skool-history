"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ExternalLink,
  EyeOff,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  School,
  X,
} from "lucide-react";
import { SECTION_COLORS } from "@/lib/section-colors";
import { CATEGORIAS, CATEGORIAS_ORDEN } from "@/lib/categorias";
import type { Categoria } from "@/lib/types/database";

export type Seccion = "dashboard" | Categoria;

interface AdminSidebarProps {
  seccion: Seccion;
  onSeccionChange: (s: Seccion) => void;
  /** Unidades por categoria, para el contador de cada entrada. */
  conteos: Record<Categoria, number>;
  onLogout: () => void;
  abierta: boolean;
  onCerrar: () => void;
}

const iconosCategoria: Record<Categoria, typeof LayoutDashboard> = {
  secundaria: School,
  uatx: GraduationCap,
  uvhm: GraduationCap,
};

// El panel las muestra todas, encendidas o no: ella tiene que poder entrar a
// una categoria apagada para prepararla antes de publicarla.
const items: {
  id: Seccion;
  label: string;
  icon: typeof LayoutDashboard;
  /** Existe en el panel pero los alumnos no la ven. */
  oculta?: boolean;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  ...CATEGORIAS_ORDEN.map((id) => ({
    id,
    label: CATEGORIAS[id].label,
    icon: iconosCategoria[id],
    oculta: !CATEGORIAS[id].visible,
  })),
];

export function AdminSidebar({
  seccion,
  onSeccionChange,
  conteos,
  onLogout,
  abierta,
  onCerrar,
}: AdminSidebarProps) {
  const [mascotaOk, setMascotaOk] = useState(true);

  return (
    <>
      {/* Velo para el cajon en movil */}
      {abierta && (
        <div
          className="fixed inset-0 z-40 bg-[var(--overlay-scrim)] backdrop-blur-sm md:hidden"
          onClick={onCerrar}
          aria-hidden
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col overflow-hidden glass-card transition-transform duration-300 md:translate-x-0 ${
          abierta ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mascota: fondo decorativo al pie de la barra. Va absoluta y detras
            de todo, para que la navegacion y el pie conserven su sitio en vez
            de que la imagen los empuje. Si el archivo no existe, desaparece. */}
        {mascotaOk && (
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 overflow-hidden"
            style={{
              // Se desvanece hacia abajo, hasta desaparecer en el borde.
              maskImage:
                "linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, #000 0%, #000 55%, transparent 100%)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/imagenroma.png"
              alt=""
              aria-hidden
              onError={() => setMascotaOk(false)}
              className="h-80 w-full select-none object-cover object-top opacity-50"
              style={{
                // Tine la ilustracion en si, no la cubre: la lleva a escala de
                // grises y la vuelve a colorear en el morado de la paleta,
                // conservando la transparencia del PNG.
                filter:
                  "grayscale(1) sepia(1) hue-rotate(215deg) saturate(2.8) brightness(0.95)",
              }}
            />
          </div>
        )}

        {/* Marca */}
        <div className="relative z-10 flex h-16 shrink-0 items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-ds-primary" />
            <span className="font-headline text-lg font-bold tracking-tight text-ds-on-surface">
              Elizaveta
            </span>
          </Link>
          <button
            onClick={onCerrar}
            className="text-ds-on-surface-variant md:hidden"
            aria-label="Cerrar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navegacion */}
        <nav className="relative z-10 min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {items.map(({ id, label, icon: Icon, oculta }) => {
            const activa = seccion === id;
            const color = SECTION_COLORS[id];
            const conteo = id === "dashboard" ? null : conteos[id];

            return (
              <button
                key={id}
                onClick={() => onSeccionChange(id)}
                // Cada seccion se identifica por su color, tanto activa como
                // al pasar el cursor.
                style={
                  activa
                    ? { backgroundColor: color.light, color: color.onLight }
                    : undefined
                }
                className={`flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${
                  activa
                    ? "shadow-editorial"
                    : "text-ds-on-surface-variant hover:bg-ds-surface-container-high"
                }`}
              >
                <Icon
                  className="h-5 w-5 shrink-0"
                  style={activa ? { color: color.accent } : undefined}
                />
                <span className="flex-1 text-left">{label}</span>
                {oculta && (
                  <span
                    title="Los alumnos no la ven"
                    className="flex shrink-0 items-center"
                  >
                    <EyeOff
                      className="h-4 w-4 opacity-70"
                      aria-label="Los alumnos no la ven"
                    />
                  </span>
                )}
                {conteo !== null && (
                  <span
                    style={
                      activa
                        ? { backgroundColor: color.accent, color: color.onAccent }
                        : undefined
                    }
                    className={`flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold ${
                      activa
                        ? ""
                        : "bg-ds-surface-container-highest text-ds-on-surface-variant"
                    }`}
                  >
                    {conteo}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Pie: se queda anclado abajo, por encima de la mascota */}
        <div className="relative z-10 space-y-1 px-3 pb-4">
          <Link
            href="/"
            target="_blank"
            className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-ds-on-surface-variant transition-colors hover:bg-ds-surface-container-high hover:text-ds-primary"
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            Ver sitio publico
          </Link>
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-ds-on-surface-variant transition-colors hover:bg-ds-surface-container-high hover:text-ds-error"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            Salir
          </button>
        </div>

      </aside>
    </>
  );
}
