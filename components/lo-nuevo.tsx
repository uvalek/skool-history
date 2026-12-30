"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { esNuevo } from "@/lib/progreso";
import { usePrimeraVisita, useVistos } from "@/lib/usar-progreso";
import { fechaCompleta, fechaDeSubida, fechaISO } from "@/lib/fechas";
import { CATEGORIAS } from "@/lib/categorias";
import type { Categoria } from "@/lib/types/database";

export interface RecursoReciente {
  id: string;
  titulo: string;
  created_at: string;
  unidadId: string;
  unidadTitulo: string;
}

function Subido({ fecha }: { fecha: string }) {
  return (
    <time
      dateTime={fechaISO(fecha)}
      title={fechaCompleta(fecha)}
      suppressHydrationWarning
    >
      {fechaDeSubida(fecha)}
    </time>
  );
}

/**
 * Lo ultimo que subio la profesora, antes que las unidades.
 *
 * Para saber si habia algo nuevo, el alumno tenia que entrar carpeta por
 * carpeta. Se ordena por fecha de subida y no de edicion a proposito: ella
 * corrige titulos por tandas, y ocho referencias renombradas taparian la tarea
 * que acaba de publicar.
 */
export function LoNuevo({
  categoria,
  recientes,
}: {
  categoria: Categoria;
  /** Del mas nuevo al mas viejo. */
  recientes: RecursoReciente[];
}) {
  const vistos = useVistos();
  const desde = usePrimeraVisita();
  const c = CATEGORIAS[categoria];
  const enlace = (r: RecursoReciente) =>
    `/${categoria}/unidad/${r.unidadId}?recurso=${r.id}`;

  if (recientes.length === 0) return null;

  // Se destaca lo mas reciente que no ha abierto. Si ya abrio todo, no se
  // destaca nada: insistirle con algo que ya vio le quita valor al aviso.
  const destacado = recientes.find((r) => !vistos[r.id]);
  const resto = recientes.filter((r) => r !== destacado).slice(0, 3);

  return (
    <section className="mb-10" aria-label="Lo más reciente">
      {destacado && (
        <Link
          href={enlace(destacado)}
          className="mb-5 flex flex-col gap-4 rounded-2xl p-5 transition-transform hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
          style={{ backgroundColor: c.accent, color: c.onAccent }}
        >
          <span className="min-w-0">
            <span className="block text-sm font-semibold">
              {esNuevo(destacado, vistos, desde)
                ? "Nuevo de la maestra"
                : "Lo último que subió la maestra"}
            </span>
            <span className="mt-1 line-clamp-3 font-headline text-xl font-extrabold leading-tight sm:text-2xl">
              {destacado.titulo}
            </span>
            <span className="mt-1.5 block text-sm">
              {destacado.unidadTitulo} · <Subido fecha={destacado.created_at} />
            </span>
          </span>
          <span
            className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-full px-5 text-sm font-bold sm:self-center"
            style={{ backgroundColor: c.onAccent, color: c.accent }}
          >
            Abrir
            <ArrowRight className="h-4 w-4" />
          </span>
        </Link>
      )}

      <h2 className="mb-1 font-headline text-base font-bold text-ds-on-surface">
        {destacado ? "También reciente" : "Lo más reciente"}
      </h2>
      <ul>
        {resto.map((r) => (
          <li key={r.id}>
            <Link
              href={enlace(r)}
              className="-mx-3 flex min-h-14 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-ds-surface-container-low"
            >
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 text-sm font-semibold text-ds-on-surface">
                  {r.titulo}
                </span>
                <span className="block text-xs text-ds-on-surface-variant">
                  {r.unidadTitulo} · <Subido fecha={r.created_at} />
                </span>
              </span>
              <MarcaNuevo
                recursos={[r]}
                accent={c.accent}
                onAccent={c.onAccent}
              />
              {vistos[r.id] && (
                <Check
                  className="h-4 w-4 shrink-0"
                  strokeWidth={3}
                  style={{ color: c.accent }}
                  aria-label="Abierto"
                />
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
