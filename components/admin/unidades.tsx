"use client";

import { useEffect, useState } from "react";
import { ArrowUpDown, LayoutGrid, List, Pencil, Plus } from "lucide-react";
import { plural } from "@/components/admin/material-fila";
import { Ordenar } from "@/components/admin/ordenar";
import { Boton, Encabezado, Objeto } from "@/components/admin/piezas";
import { CATEGORIAS, CATEGORIAS_ORDEN } from "@/lib/categorias";
import { tiempoRelativo } from "@/lib/fechas";
import { getFolderColor } from "@/lib/folder-colors";
import type { Pantalla } from "@/lib/pantallas";
import { cn } from "@/lib/utils";
import type { Categoria, Recurso, Unidad } from "@/lib/types/database";

const CLAVE_VISTA = "admin-vista-unidades";
type Vista = "galeria" | "lista";

const VISTAS = [
  { id: "galeria", texto: "Tarjetas", icono: LayoutGrid },
  { id: "lista", texto: "Lista", icono: List },
] as const;

function resumenDe(recursos: Recurso[]): string {
  const refs = recursos.filter((r) => r.tipo === "referencia").length;
  const mat = recursos.length - refs;
  if (!recursos.length) return "Sin material: los alumnos no la ven";
  return [
    mat > 0 && plural(mat, "material", "materiales"),
    refs > 0 && plural(refs, "referencia", "referencias"),
  ]
    .filter(Boolean)
    .join(" y ");
}

export function Portada({
  unidad,
  className,
}: {
  unidad: Pick<Unidad, "imagen_url" | "color">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden",
        className
      )}
      style={{ background: getFolderColor(unidad.color).bgHex }}
    >
      {unidad.imagen_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={unidad.imagen_url}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <Objeto nombre="carpeta" className="h-[70%] w-[70%]" />
      )}
    </div>
  );
}

export function Unidades({
  categoria,
  unidades,
  recursos,
  onIr,
  onGuardarOrden,
  onTocado,
  onLimpio,
}: {
  categoria: Categoria;
  unidades: Unidad[];
  recursos: Recurso[];
  onIr: (p: Pantalla) => void;
  onGuardarOrden: (ids: string[]) => Promise<boolean>;
  onTocado: () => void;
  onLimpio: () => void;
}) {
  const [vista, setVista] = useState<Vista>("galeria");
  const [ordenando, setOrdenando] = useState(false);

  useEffect(() => {
    const v = localStorage.getItem(CLAVE_VISTA);
    if (v === "galeria" || v === "lista") setVista(v);
  }, []);

  const visibles = unidades
    .filter((u) => u.categoria === categoria)
    .sort((a, b) => a.orden - b.orden);
  const materialDe = (u: Unidad) => recursos.filter((r) => r.unidad_id === u.id);
  const abrir = (u: Unidad) => onIr({ id: "unidad", unidadId: u.id });
  const editar = (u: Unidad) =>
    onIr({ id: "datos-unidad", categoria: u.categoria, unidadId: u.id });

  return (
    <>
      <Encabezado
        objeto="templo"
        titulo="Mis unidades"
        detalle="Toque una unidad para ver y cambiar su material."
      >
        <Boton onClick={() => onIr({ id: "datos-unidad", categoria })}>
          <Plus className="h-6 w-6" aria-hidden />
          Nueva unidad
        </Boton>
      </Encabezado>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="p-vidrio flex flex-wrap gap-1 rounded-[22px] p-1.5">
          {CATEGORIAS_ORDEN.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === categoria}
              onClick={() => onIr({ id: "unidades", categoria: id })}
              className={cn(
                "min-h-12 rounded-2xl px-4 text-left font-bold leading-tight",
                id === categoria
                  ? "bg-[var(--p-acento)] text-white"
                  : "hover:bg-[var(--p-carta2)]"
              )}
            >
              {CATEGORIAS[id].label}
              {!CATEGORIAS[id].visible && (
                <span className="font-semibold"> (oculta)</span>
              )}
            </button>
          ))}
        </div>

        {visibles.length > 1 && !ordenando && (
          <div className="flex flex-wrap gap-3">
            <div className="p-vidrio flex gap-1 rounded-[22px] p-1.5">
              {VISTAS.map(({ id, texto, icono: Icono }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={vista === id}
                  onClick={() => {
                    setVista(id);
                    localStorage.setItem(CLAVE_VISTA, id);
                  }}
                  className={cn(
                    "flex min-h-12 items-center gap-2 rounded-2xl px-4 font-bold",
                    vista === id && "bg-[var(--p-carta2)]"
                  )}
                >
                  <Icono className="h-5 w-5" aria-hidden />
                  {texto}
                </button>
              ))}
            </div>
            <Boton tipo="suave" onClick={() => setOrdenando(true)}>
              <ArrowUpDown className="h-5 w-5" aria-hidden />
              Cambiar el orden
            </Boton>
          </div>
        )}
      </div>

      {!CATEGORIAS[categoria].visible && (
        <p className="p-ambar mb-5 rounded-[22px] px-5 py-4 font-semibold">
          Los alumnos no ven {CATEGORIAS[categoria].label} por ahora. Puede
          preparar aquí el material antes de mostrarlo.
        </p>
      )}

      {ordenando ? (
        <Ordenar
          grupos={[{ items: visibles }]}
          onTocado={onTocado}
          onCancelar={() => {
            onLimpio();
            setOrdenando(false);
          }}
          onGuardar={async (ids) => {
            if (await onGuardarOrden(ids)) setOrdenando(false);
          }}
        />
      ) : visibles.length === 0 ? (
        <div className="p-vidrio rounded-[30px] px-6 py-14 text-center">
          <Objeto nombre="carpeta" className="mx-auto h-28 w-28" />
          <p className="mt-4 text-2xl font-extrabold">Aquí no hay unidades</p>
          <p className="mt-1 text-[var(--p-suave)]">
            Cree la primera con el botón “Nueva unidad”.
          </p>
        </div>
      ) : (
        <ul
          className={cn(
            "grid gap-4",
            vista === "galeria" && "sm:grid-cols-2 xl:grid-cols-3"
          )}
        >
          {visibles.map((u) => {
            const material = materialDe(u);
            const lista = vista === "lista";
            return (
              // Toda la tarjeta abre la unidad: el titulo cubre la tarjeta y
              // "Editar" queda por encima.
              <li
                key={u.id}
                className={cn(
                  "p-vidrio relative flex overflow-hidden rounded-[28px]",
                  lista ? "flex-wrap items-center gap-4 p-3" : "flex-col"
                )}
              >
                <Portada
                  unidad={u}
                  className={lista ? "h-20 w-24 rounded-[20px]" : "h-36 w-full"}
                />
                <div
                  className={cn("min-w-0 flex-1", lista ? "basis-52" : "px-5 pt-4")}
                >
                  <h2 className="text-xl font-extrabold [overflow-wrap:anywhere]">
                    <button
                      type="button"
                      onClick={() => abrir(u)}
                      className="text-left after:absolute after:inset-0 after:rounded-[28px] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-[var(--p-acento-fuerte)]"
                    >
                      {u.titulo}
                    </button>
                  </h2>
                  {!lista && u.descripcion && (
                    <p className="mt-1 line-clamp-2 text-base text-[var(--p-suave)]">
                      {u.descripcion}
                    </p>
                  )}
                  <p className="mt-1.5 font-semibold">{resumenDe(material)}</p>
                  <p className="text-base text-[var(--p-suave)]">
                    Último cambio: {tiempoRelativo(u.updated_at)}
                  </p>
                </div>
                <div className={cn("flex gap-2", !lista && "p-5 pt-4")}>
                  <span
                    aria-hidden
                    className="flex min-h-12 flex-1 items-center justify-center rounded-2xl bg-[var(--p-acento)] px-5 font-bold text-white"
                  >
                    Abrir
                  </span>
                  <Boton
                    tipo="suave"
                    className="relative z-10 min-h-12 flex-1 px-5"
                    onClick={() => editar(u)}
                    aria-label={`Editar los datos de ${u.titulo}`}
                  >
                    <Pencil className="h-5 w-5" aria-hidden />
                    Editar
                  </Boton>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
