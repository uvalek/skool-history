"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { CLAVE_TEMA, CLAVE_TEMA_PANEL } from "@/lib/tema";

function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

const poner = (oscuro: boolean) =>
  document.documentElement.classList.toggle("dark", oscuro);

/**
 * El script de <head> ya puso el tema al cargar. Esto cubre entrar o salir del
 * panel sin recargar, donde ese script no vuelve a correr.
 */
export function TemaDelPanel() {
  useEffect(() => {
    poner(leer(CLAVE_TEMA_PANEL) === "oscuro");
    return () => {
      poner(leer(CLAVE_TEMA) !== "claro");
    };
  }, []);
  return null;
}

export function BotonTema({ className }: { className?: string }) {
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
        poner(!oscuro);
        setOscuro(!oscuro);
        try {
          localStorage.setItem(CLAVE_TEMA_PANEL, oscuro ? "claro" : "oscuro");
        } catch {
          // Sin almacenamiento, dura lo que la pestaña.
        }
      }}
    >
      <Icono className="h-5 w-5 shrink-0" aria-hidden />
      {oscuro ? "Fondo claro" : "Fondo oscuro"}
    </button>
  );
}
