"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { CLAVE_TEMA, type Tema } from "@/lib/tema";
import { cn } from "@/lib/utils";

/**
 * Cambia entre fondo claro y oscuro, y recuerda la eleccion.
 *
 * El estado arranca en claro porque es lo que pinta el servidor; si alguien
 * tenia guardado oscuro, el efecto lo corrige al montar. Para entonces el
 * script de <head> ya puso los colores, asi que solo cambia el icono.
 */
export function ThemeToggle({
  className,
  compacto = false,
}: {
  className?: string;
  /** En el telefono deja solo el icono; el nombre sigue para el lector. */
  compacto?: boolean;
}) {
  const [oscuro, setOscuro] = useState(false);

  useEffect(() => {
    setOscuro(document.documentElement.classList.contains("dark"));
  }, []);

  const Icono = oscuro ? Sun : Moon;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const siguiente: Tema = oscuro ? "claro" : "oscuro";
        document.documentElement.classList.toggle("dark", !oscuro);
        setOscuro(!oscuro);
        try {
          localStorage.setItem(CLAVE_TEMA, siguiente);
        } catch {
          // Sin almacenamiento, dura lo que la pestaña.
        }
      }}
    >
      <Icono className="h-5 w-5 shrink-0" aria-hidden />
      <span className={cn(compacto && "max-sm:sr-only")}>
        {oscuro ? "Fondo claro" : "Fondo oscuro"}
      </span>
    </button>
  );
}
