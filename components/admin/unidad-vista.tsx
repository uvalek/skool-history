"use client";

import { useState } from "react";
import { ArrowLeft, ArrowUpDown, ExternalLink, Pencil, Plus } from "lucide-react";
import {
  MaterialFila,
  contenidoDe,
  plural,
} from "@/components/admin/material-fila";
import { Ordenar } from "@/components/admin/ordenar";
import { Boton, Objeto, claseBoton } from "@/components/admin/piezas";
import { Portada } from "@/components/admin/unidades";
import { CATEGORIAS } from "@/lib/categorias";
import type { Pantalla } from "@/lib/pantallas";
import { cn } from "@/lib/utils";
import type { Recurso, ResumenDeUso, Unidad } from "@/lib/types/database";

export function Regresar({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <Boton tipo="suave" className="mb-5 min-h-12 px-5" onClick={onClick}>
      <ArrowLeft className="h-5 w-5" aria-hidden />
      {children}
    </Boton>
  );
}

export function UnidadVista({
  unidad,
  recursos,
  uso,
  onIr,
  onGuardarOrden,
  onTocado,
  onLimpio,
}: {
  unidad: Unidad;
  recursos: Recurso[];
  uso: ResumenDeUso | null;
  onIr: (p: Pantalla) => void;
  onGuardarOrden: (ids: string[]) => Promise<boolean>;
  onTocado: () => void;
  onLimpio: () => void;
}) {
  const [ordenando, setOrdenando] = useState(false);

  const suyos = recursos
    .filter((r) => r.unidad_id === unidad.id)
    .sort((a, b) => a.orden - b.orden);
  // Los mismos dos grupos, y en el mismo orden, que ven los alumnos.
  const grupos = [
    { titulo: "Material de clase", items: suyos.filter((r) => r.tipo !== "referencia") },
    { titulo: "Referencias", items: suyos.filter((r) => r.tipo === "referencia") },
  ].filter((g) => g.items.length > 0);

  const vistos = new Set(uso?.recursos_vistos);
  const publicada = CATEGORIAS[unidad.categoria].visible && suyos.length > 0;

  return (
    <>
      <Regresar
        onClick={() => onIr({ id: "unidades", categoria: unidad.categoria })}
      >
        Todas las unidades
      </Regresar>

      <div className="p-vidrio mb-5 flex flex-wrap items-center gap-5 rounded-[30px] p-5 sm:p-6">
        <Portada unidad={unidad} className="h-28 w-36 rounded-[22px]" />
        <div className="min-w-0 flex-1 basis-64">
          <h1 className="text-3xl font-extrabold [overflow-wrap:anywhere] sm:text-4xl">
            {unidad.titulo}
          </h1>
          {unidad.descripcion && (
            <p className="mt-1 text-[var(--p-suave)]">{unidad.descripcion}</p>
          )}
        </div>
        <div className="flex w-full flex-wrap gap-3 max-sm:flex-col">
          <Boton onClick={() => onIr({ id: "material", unidadId: unidad.id })}>
            <Plus className="h-6 w-6" aria-hidden />
            Agregar material
          </Boton>
          <Boton
            tipo="suave"
            onClick={() =>
              onIr({
                id: "datos-unidad",
                categoria: unidad.categoria,
                unidadId: unidad.id,
              })
            }
          >
            <Pencil className="h-5 w-5" aria-hidden />
            Editar la unidad
          </Boton>
          {grupos.some((g) => g.items.length > 1) && !ordenando && (
            <Boton tipo="suave" onClick={() => setOrdenando(true)}>
              <ArrowUpDown className="h-5 w-5" aria-hidden />
              Cambiar el orden
            </Boton>
          )}
          {publicada && (
            <a
              href={`/${unidad.categoria}/unidad/${unidad.id}`}
              target="_blank"
              className={claseBoton("suave")}
            >
              <ExternalLink className="h-5 w-5" aria-hidden />
              Ver como alumno
            </a>
          )}
        </div>
      </div>

      {ordenando ? (
        <Ordenar
          grupos={grupos}
          onTocado={onTocado}
          onCancelar={() => {
            onLimpio();
            setOrdenando(false);
          }}
          onGuardar={async (ids) => {
            if (await onGuardarOrden(ids)) setOrdenando(false);
          }}
        />
      ) : suyos.length === 0 ? (
        <div className="p-vidrio rounded-[30px] px-6 py-14 text-center">
          <Objeto nombre="libros" className="mx-auto h-28 w-28" />
          <p className="mt-4 text-2xl font-extrabold">
            Esta unidad está vacía
          </p>
          <p className="mt-1 text-[var(--p-suave)]">
            Los alumnos la verán cuando agregue el primer material.
          </p>
        </div>
      ) : (
        grupos.map((g) => (
          <section key={g.titulo} className="mb-6">
            <h2 className="mb-3 px-1 text-2xl font-extrabold">
              {g.titulo} ({g.items.length})
            </h2>
            <div className="space-y-3">
              {g.items.map((r) => (
                <MaterialFila
                  key={r.id}
                  recurso={r}
                  detalle={contenidoDe(r)}
                  estado={
                    uso && (
                      <span
                        className={cn(
                          "block text-base font-bold",
                          vistos.has(r.id)
                            ? "text-[var(--p-bien)]"
                            : "text-[var(--p-suave)]"
                        )}
                      >
                        {vistos.has(r.id)
                          ? "Ya lo abrieron"
                          : "Nadie lo ha abierto en 30 días"}
                      </span>
                    )
                  }
                  onClick={() =>
                    onIr({
                      id: "material",
                      unidadId: unidad.id,
                      recursoId: r.id,
                    })
                  }
                />
              ))}
            </div>
          </section>
        ))
      )}
      <p className="sr-only">{plural(suyos.length, "material", "materiales")}</p>
    </>
  );
}
