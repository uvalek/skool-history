"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { Objeto } from "@/components/basicos";
import { IconoTipo } from "@/components/tipo-material";
import { coincide, ordenarPorRelevancia, palabrasDe } from "@/lib/buscar";
import type { Categoria } from "@/lib/types/database";

export interface UnidadBuscable {
  id: string;
  titulo: string;
  descripcion: string;
}

export interface RecursoBuscable {
  id: string;
  titulo: string;
  tipo: string;
  unidadId: string;
  unidadTitulo: string;
}

interface BuscadorCategoriaProps {
  categoria: Categoria;
  etiqueta: string;
  unidades: UnidadBuscable[];
  recursos: RecursoBuscable[];
  /** La rejilla normal: se muestra mientras no se busca nada. */
  children: React.ReactNode;
}

/**
 * Busca dentro de una categoria, sin salir de la pagina.
 *
 * Filtra en el navegador sobre los titulos que la pagina ya trajo, en vez de
 * consultar la base en cada tecla: son unas decenas de recursos por
 * categoria, asi que el resultado es inmediato y no hay estado de carga que
 * explicar. Solo viajan titulos, no las descripciones, que son markdown largo
 * y multiplicarian el peso de la pagina para todos los que nunca buscan.
 */
export function BuscadorCategoria({
  categoria,
  etiqueta,
  unidades,
  recursos,
  children,
}: BuscadorCategoriaProps) {
  const [consulta, setConsulta] = useState("");

  const palabras = useMemo(() => palabrasDe(consulta), [consulta]);
  const buscando = palabras.length > 0;

  const unidadesHalladas = useMemo(
    () =>
      buscando
        ? ordenarPorRelevancia(
            unidades.filter(
              (u) =>
                coincide(u.titulo, palabras) ||
                (u.descripcion && coincide(u.descripcion, palabras))
            ),
            consulta,
            (u) => u.titulo
          )
        : [],
    [buscando, unidades, palabras, consulta]
  );

  const recursosHallados = useMemo(
    () =>
      buscando
        ? ordenarPorRelevancia(
            recursos.filter((r) => coincide(r.titulo, palabras)),
            consulta,
            (r) => r.titulo
          )
        : [],
    [buscando, recursos, palabras, consulta]
  );

  const total = unidadesHalladas.length + recursosHallados.length;

  const claseFila =
    "p-carta p-toca flex items-center gap-4 !rounded-[22px] p-3 pr-4";

  return (
    <>
      <div className="relative mb-6">
        <Search
          className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-[var(--p-acento-fuerte)]"
          aria-hidden
        />
        <input
          type="search"
          value={consulta}
          onChange={(e) => setConsulta(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setConsulta("")}
          placeholder="Buscar una tarea o un tema"
          aria-label={`Buscar unidades y materiales de ${etiqueta}`}
          className="p-campo min-h-16 !rounded-[22px] !pl-14 !pr-16"
        />
        {consulta && (
          <button
            type="button"
            onClick={() => setConsulta("")}
            aria-label="Borrar la búsqueda"
            className="absolute right-2.5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-2xl hover:bg-[var(--p-pozo)]"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        )}
      </div>

      {/* Mientras no se busca nada, la pagina es la de siempre. */}
      {!buscando ? (
        children
      ) : total === 0 ? (
        <div className="p-vidrio rounded-[30px] px-6 py-14 text-center">
          <Objeto nombre="ojos" className="mx-auto h-24 w-24" />
          <p className="mt-4 text-2xl font-extrabold [overflow-wrap:anywhere]">
            No encontramos “{consulta.trim()}”
          </p>
          <p className="mt-1 text-[var(--p-suave)]">
            Prueba con menos palabras o con el número de la tarea.
          </p>
        </div>
      ) : (
        <div className="p-vidrio rounded-[30px] p-5 sm:p-6">
          <p className="text-[var(--p-suave)]" role="status">
            {total} {total === 1 ? "resultado" : "resultados"}
          </p>

          {unidadesHalladas.length > 0 && (
            <section className="mt-4">
              <h2 className="mb-3 text-2xl font-extrabold">Unidades</h2>
              <ul className="space-y-3">
                {unidadesHalladas.map((u) => (
                  <li key={u.id}>
                    <Link
                      href={`/${categoria}/unidad/${u.id}`}
                      className={claseFila}
                    >
                      <Objeto nombre="carpeta" className="h-14 w-14" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug">
                          {u.titulo}
                        </span>
                        {u.descripcion && (
                          <span className="line-clamp-2 text-base text-[var(--p-suave)]">
                            {u.descripcion}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recursosHallados.length > 0 && (
            <section className="mt-6">
              <h2 className="mb-3 text-2xl font-extrabold">Materiales</h2>
              <ul className="space-y-3">
                {recursosHallados.map((r) => (
                  <li key={r.id}>
                    {/* El enlace lleva al recurso, no solo a su unidad: sin
                        ?recurso= tendria que buscarlo otra vez a mano. */}
                    <Link
                      href={`/${categoria}/unidad/${r.unidadId}?recurso=${r.id}`}
                      className={claseFila}
                    >
                      <IconoTipo tipo={r.tipo} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold leading-snug [overflow-wrap:anywhere]">
                          {r.titulo}
                        </span>
                        <span className="block text-base leading-snug text-[var(--p-suave)]">
                          {r.unidadTitulo}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
