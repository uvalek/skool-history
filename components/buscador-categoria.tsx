"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FolderOpen, Search, X } from "lucide-react";
import { EtiquetaTipo } from "@/components/etiqueta-tipo";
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
  /** Color de la categoria, para el foco y los enlaces. */
  accent: string;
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
  accent,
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

  return (
    <>
      <div className="mb-8">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-on-surface-variant" />
          <input
            type="search"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setConsulta("")}
            placeholder={`Buscar en ${etiqueta}`}
            aria-label={`Buscar unidades y materiales de ${etiqueta}`}
            className="w-full rounded-full bg-ds-surface-container-low py-3 pl-11 pr-11 text-sm text-ds-on-surface outline-none ghost-border border placeholder:text-ds-on-surface-variant focus:border-transparent focus:outline-2 focus:outline-offset-2"
            style={{ outlineColor: accent }}
          />
          {consulta && (
            <button
              type="button"
              onClick={() => setConsulta("")}
              aria-label="Borrar la busqueda"
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ds-on-surface-variant transition-colors hover:text-ds-primary"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mientras no se busca nada, la pagina es la de siempre. */}
      {!buscando ? (
        children
      ) : total === 0 ? (
        <div className="rounded-xl bg-ds-surface-container-low py-16 text-center">
          <p className="text-sm text-ds-on-surface-variant">
            Nada en {etiqueta} coincide con «{consulta.trim()}».
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          <p className="text-sm text-ds-on-surface-variant">
            {total} {total === 1 ? "resultado" : "resultados"} para «
            {consulta.trim()}»
          </p>

          {unidadesHalladas.length > 0 && (
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ds-on-surface-variant">
                Unidades
              </h2>
              <ul className="space-y-1">
                {unidadesHalladas.map((u) => (
                  <li key={u.id}>
                    <Link
                      href={`/${categoria}/unidad/${u.id}`}
                      className="flex items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-ds-surface-container-low"
                    >
                      <FolderOpen
                        className="h-4 w-4 shrink-0"
                        style={{ color: accent }}
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-semibold text-ds-on-surface">
                          {u.titulo}
                        </span>
                        {u.descripcion && (
                          <span className="block truncate text-xs text-ds-on-surface-variant">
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
            <section>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ds-on-surface-variant">
                Materiales
              </h2>
              <ul className="space-y-1">
                {recursosHallados.map((r) => (
                  <li key={r.id}>
                    {/* El enlace lleva al recurso, no solo a su unidad: sin
                        ?recurso= el alumno aterrizaria en el primero de la
                        lista y tendria que buscarlo otra vez a mano. */}
                    <Link
                      href={`/${categoria}/unidad/${r.unidadId}?recurso=${r.id}`}
                      className="flex items-start gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-ds-surface-container-low"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold text-ds-on-surface">
                          {r.titulo}
                        </span>
                        <span className="block truncate text-xs text-ds-on-surface-variant">
                          {r.unidadTitulo}
                        </span>
                      </span>
                      <EtiquetaTipo tipo={r.tipo} className="mt-0.5" />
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
