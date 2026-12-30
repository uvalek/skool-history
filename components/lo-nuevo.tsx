"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Abierto } from "@/components/abierto";
import { Objeto } from "@/components/basicos";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { ASPECTO_TIPO, IconoTipo } from "@/components/tipo-material";
import { esNuevo } from "@/lib/progreso";
import { tipoRecurso } from "@/lib/tipos-recurso";
import { usePrimeraVisita, useVistos } from "@/lib/usar-progreso";
import { fechaCompleta, fechaDeSubida, fechaISO } from "@/lib/fechas";
import { cn } from "@/lib/utils";
import type { Categoria } from "@/lib/types/database";

export interface RecursoReciente {
  id: string;
  titulo: string;
  tipo: string;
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
  const enlace = (r: RecursoReciente) =>
    `/${categoria}/unidad/${r.unidadId}?recurso=${r.id}`;

  if (recientes.length === 0) return null;

  // Se destaca lo mas reciente que no ha abierto. Si ya abrio todo, no se
  // destaca nada: insistirle con algo que ya vio le quita valor al aviso.
  const destacado = recientes.find((r) => !vistos[r.id]);
  const resto = recientes.filter((r) => r !== destacado).slice(0, 3);

  return (
    <section
      className={cn("mb-8 grid gap-4", destacado && "lg:grid-cols-2")}
      aria-label="Lo más reciente"
    >
      {destacado && (
        <Link
          href={enlace(destacado)}
          className="p-lila relative flex min-h-72 flex-col justify-end overflow-hidden rounded-[30px] p-6 transition-transform hover:-translate-y-0.5 active:scale-[0.99] sm:p-8"
        >
          <Objeto
            nombre={ASPECTO_TIPO[tipoRecurso(destacado.tipo).id].objeto}
            className="absolute right-5 top-5 h-28 w-28 sm:h-36 sm:w-36"
          />
          {/* El titulo puede ser largo: el hueco del objeto va arriba, no al
              lado, para que nunca se encimen. */}
          <span className="mb-auto max-w-[60%] pb-20 text-lg font-bold sm:pb-28">
            {esNuevo(destacado, vistos, desde)
              ? "Nuevo de la maestra"
              : "Lo último que subió la maestra"}
          </span>
          <span className="line-clamp-3 text-3xl font-extrabold leading-tight [overflow-wrap:anywhere] sm:text-4xl">
            {destacado.titulo}
          </span>
          <span className="mt-2 text-lg font-semibold leading-snug">
            {destacado.unidadTitulo}, <Subido fecha={destacado.created_at} />
          </span>
          <span className="mt-5 inline-flex min-h-14 items-center gap-2 self-start rounded-2xl bg-[#24104f] px-6 text-lg font-bold text-white">
            Abrir
            <ArrowRight className="h-5 w-5" aria-hidden />
          </span>
        </Link>
      )}

      {resto.length > 0 && (
        <div className="p-vidrio rounded-[30px] p-5 sm:p-6">
          <h2 className="mb-4 text-2xl font-extrabold">
            {destacado ? "También reciente" : "Lo más reciente"}
          </h2>
          <ul className="space-y-3">
            {resto.map((r) => (
              <li key={r.id}>
                <Link
                  href={enlace(r)}
                  className="p-carta p-toca flex items-center gap-4 !rounded-[22px] p-3 pr-4"
                >
                  <IconoTipo tipo={r.tipo} />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 font-bold leading-snug">
                      {r.titulo}
                    </span>
                    <span className="line-clamp-2 text-base leading-snug text-[var(--p-suave)]">
                      {r.unidadTitulo}, <Subido fecha={r.created_at} />
                    </span>
                  </span>
                  <MarcaNuevo recursos={[r]} />
                  {vistos[r.id] && <Abierto />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
