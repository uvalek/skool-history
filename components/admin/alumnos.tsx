"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { GraficaVisitas } from "@/components/admin/grafica-visitas";
import { Baldosa } from "@/components/admin/inicio";
import { MaterialFila, plural } from "@/components/admin/material-fila";
import { Encabezado } from "@/components/admin/piezas";
import { Boton } from "@/components/basicos";
import { fechaDeSubida, tiempoRelativo } from "@/lib/fechas";
import type { Pantalla } from "@/lib/pantallas";
import type { Recurso, ResumenDeUso, Unidad } from "@/lib/types/database";

/** Ventana que mide el resumen. Es la que se le pide a la base. */
export const DIAS_DE_USO = 30;

const DE_ENTRADA = 6;

/**
 * Sin cuentas no hay a quien contar: esto son cosas que se abrieron, no
 * personas. Esta escrito en esas palabras a proposito, para que nadie lea de
 * aqui una asistencia que no existe.
 */
export function Alumnos({
  uso,
  unidades,
  recursos,
  onIr,
}: {
  uso: ResumenDeUso | null;
  unidades: Unidad[];
  recursos: Recurso[];
  onIr: (p: Pantalla) => void;
}) {
  const [todos, setTodos] = useState(false);

  if (!uso) {
    return (
      <>
        <Encabezado objeto="grafica" titulo="Mis alumnos" />
        <p className="p-vidrio rounded-[26px] p-6">
          No se pudieron leer las visitas en este momento. El resto del panel
          funciona igual. Vuelva a intentarlo más tarde.
        </p>
      </>
    );
  }

  const unidadDe = new Map(unidades.map((u) => [u.id, u]));
  const recursoDe = new Map(recursos.map((r) => [r.id, r]));
  const nombreUnidad = (r: Recurso) =>
    (r.unidad_id && unidadDe.get(r.unidad_id)?.titulo) || "Sin unidad";
  const editar = (r: Recurso) =>
    onIr({
      id: "material",
      unidadId: r.unidad_id ?? undefined,
      recursoId: r.id,
    });

  const vistos = new Set(uso.recursos_vistos);
  const sinAbrir = recursos
    .filter((r) => !vistos.has(r.id))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  // Mientras nadie abra un documento o un video, la lista cuenta visitas: una
  // columna de ceros parece que el portal no se usa.
  const hayMaterial = uso.documentos_abiertos + uso.videos_vistos > 0;

  return (
    <>
      <Encabezado
        objeto="grafica"
        titulo="Mis alumnos"
        detalle={`Lo que abrieron en los últimos ${DIAS_DE_USO} días.${
          uso.ultima ? ` Última visita: ${tiempoRelativo(uso.ultima)}.` : ""
        }`}
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Baldosa color="p-verde" objeto="ojos" numero={uso.sesiones} titulo="Veces que entraron" />
        <Baldosa color="p-cielo" objeto="documento" numero={uso.documentos_abiertos} titulo="Documentos abiertos" />
        <Baldosa color="p-coral" objeto="claqueta" numero={uso.videos_vistos} titulo="Videos vistos" />
        <Baldosa color="p-ambar" objeto="libro" numero={uso.recursos_abiertos} titulo="Páginas de material vistas" />
      </div>

      <section className="p-vidrio mt-4 rounded-[30px] p-5 sm:p-6">
        <GraficaVisitas porDia={uso.por_dia} />
      </section>

      <div className="mt-4 grid items-start gap-4 xl:grid-cols-2">
        <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold">Lo que más abren</h2>
          <div className="mt-4 space-y-3">
            {uso.por_recurso.map(({ recurso_id, n, material }) => {
              const r = recursoDe.get(recurso_id);
              if (!r) return null;
              return (
                <MaterialFila
                  key={recurso_id}
                  recurso={r}
                  detalle={nombreUnidad(r)}
                  estado={
                    <span className="block text-base font-bold text-[var(--p-bien)]">
                      {hayMaterial &&
                        `Abierto ${plural(material, "vez", "veces")}, `}
                      {plural(n, "visita", "visitas")}
                    </span>
                  }
                  accion="Ver"
                  onClick={() => editar(r)}
                />
              );
            })}
            {uso.por_recurso.length === 0 && (
              <p className="text-[var(--p-suave)]">
                Nadie ha abierto material todavía.
              </p>
            )}
          </div>
        </section>

        <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold">
            Nadie lo ha abierto ({sinAbrir.length})
          </h2>
          <div className="mt-4 space-y-3">
            {(todos ? sinAbrir : sinAbrir.slice(0, DE_ENTRADA)).map((r) => (
              <MaterialFila
                key={r.id}
                recurso={r}
                detalle={`${nombreUnidad(r)}, subido ${fechaDeSubida(r.created_at)}`}
                accion="Ver"
                onClick={() => editar(r)}
              />
            ))}
            {sinAbrir.length === 0 && (
              <p className="text-[var(--p-suave)]">
                Todo el material se ha abierto al menos una vez.
              </p>
            )}
            {sinAbrir.length > DE_ENTRADA && (
              <Boton
                tipo="suave"
                className="w-full"
                onClick={() => setTodos(!todos)}
              >
                {todos ? "Mostrar menos" : `Mostrar los ${sinAbrir.length}`}
              </Boton>
            )}
          </div>
        </section>
      </div>

      {uso.por_unidad.length > 0 && (
        <section className="p-vidrio mt-4 rounded-[30px] p-5 sm:p-6">
          <h2 className="text-2xl font-extrabold">Unidades más visitadas</h2>
          <div className="mt-4 grid gap-3 xl:grid-cols-2">
            {uso.por_unidad.map(({ unidad_id, n }) => {
              const u = unidadDe.get(unidad_id);
              if (!u) return null;
              return (
                <button
                  key={unidad_id}
                  type="button"
                  onClick={() => onIr({ id: "unidad", unidadId: u.id })}
                  className="p-carta p-toca flex min-h-16 w-full items-center gap-4 !rounded-[22px] px-5 py-3 text-left"
                >
                  <span className="min-w-0 flex-1 font-bold leading-snug">
                    {u.titulo}
                  </span>
                  <span className="shrink-0 text-[var(--p-suave)]">
                    {plural(n, "visita", "visitas")}
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden />
                </button>
              );
            })}
          </div>
        </section>
      )}

      <p className="mt-5 px-2 text-base text-[var(--p-suave)]">
        El portal no pide cuenta, así que no sabe quién entró: “veces que
        entraron” son visitas, no alumnos distintos. Los documentos y videos se
        cuentan desde el 29 de diciembre de 2026.
      </p>
    </>
  );
}
