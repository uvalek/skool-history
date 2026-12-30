"use client";

import { esNuevo } from "@/lib/progreso";
import { usePrimeraVisita, useVistos } from "@/lib/usar-progreso";
import { cn } from "@/lib/utils";

interface MarcaNuevoProps {
  /** Uno para la lista de una unidad; todos los suyos para su tarjeta. */
  recursos: { id: string; created_at: string }[];
  accent: string;
  onAccent: string;
  /** Escribe cuantos son: "2 nuevos". */
  contar?: boolean;
  className?: string;
}

/** Pildora de "Nuevo". No pinta nada si el alumno ya lo abrio todo. */
export function MarcaNuevo({
  recursos,
  accent,
  onAccent,
  contar = false,
  className,
}: MarcaNuevoProps) {
  const vistos = useVistos();
  const desde = usePrimeraVisita();
  const n = recursos.filter((r) => esNuevo(r, vistos, desde)).length;
  if (n === 0) return null;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-bold",
        className
      )}
      style={{ backgroundColor: accent, color: onAccent }}
    >
      {contar ? `${n} ${n === 1 ? "nuevo" : "nuevos"}` : "Nuevo"}
    </span>
  );
}
