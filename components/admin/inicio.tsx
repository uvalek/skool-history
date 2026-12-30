"use client";

import { ArrowRight } from "lucide-react";
import { GraficaVisitas } from "@/components/admin/grafica-visitas";
import { MaterialFila, contenidoDe } from "@/components/admin/material-fila";
import { MasOpciones } from "@/components/admin/menu";
import { Boton, Objeto, type NombreObjeto } from "@/components/admin/piezas";
import { fechaDeSubida } from "@/lib/fechas";
import { CATEGORIA_INICIAL, type Pantalla } from "@/lib/pantallas";
import { cn } from "@/lib/utils";
import type { Recurso, ResumenDeUso, Unidad } from "@/lib/types/database";

export function Baldosa({
  color,
  objeto,
  numero,
  titulo,
  detalle,
  onClick,
}: {
  color: string;
  objeto: NombreObjeto;
  numero: number;
  titulo: string;
  detalle?: string;
  onClick?: () => void;
}) {
  const clase = cn(
    "relative flex min-h-44 w-full flex-col justify-end overflow-hidden rounded-[26px] p-5 text-left",
    color
  );
  const contenido = (
    <>
      <Objeto
        nombre={objeto}
        className="absolute right-3 top-3 h-20 w-20 xl:h-24 xl:w-24"
      />
      <span className="text-5xl font-extrabold leading-none">{numero}</span>
      <span className="mt-2 text-lg font-bold leading-tight">{titulo}</span>
      {detalle && <span className="text-base leading-snug">{detalle}</span>}
    </>
  );
  return onClick ? (
    <button
      type="button"
      onClick={onClick}
      className={cn(clase, "transition-transform hover:-translate-y-0.5 active:scale-[0.985]")}
    >
      {contenido}
    </button>
  ) : (
    <div className={clase}>{contenido}</div>
  );
}

function saludo(): string {
  const h = new Date().getHours();
  if (h < 12) return "Buenos días";
  return h < 19 ? "Buenas tardes" : "Buenas noches";
}

export function Inicio({
  unidades,
  recursos,
  uso,
  onIr,
  onSalir,
}: {
  unidades: Unidad[];
  recursos: Recurso[];
  uso: ResumenDeUso | null;
  onIr: (p: Pantalla) => void;
  onSalir: () => void;
}) {
  const tituloDe = new Map(unidades.map((u) => [u.id, u.titulo]));
  const recientes = [...recursos].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  const vistos = new Set(uso?.recursos_vistos);
  const sinAbrir = uso ? recientes.filter((r) => !vistos.has(r.id)) : [];

  const editar = (r: Recurso) =>
    onIr({
      id: "material",
      unidadId: r.unidad_id ?? undefined,
      recursoId: r.id,
    });

  return (
    <>
      <div className="mb-6">
        <h1 className="text-4xl font-extrabold sm:text-5xl">
          {saludo()}, profesora
        </h1>
        <p className="mt-2 text-xl text-[var(--p-suave)]">
          Hoy es{" "}
          {new Date().toLocaleDateString("es-MX", {
            weekday: "long",
            day: "numeric",
            month: "long",
          })}
          . ¿Qué quiere hacer?
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onIr({ id: "material" })}
          className="p-lila relative col-span-2 flex min-h-[25rem] flex-col justify-end overflow-hidden rounded-[30px] p-6 text-left transition-transform hover:-translate-y-0.5 active:scale-[0.99] sm:min-h-72 sm:p-8 xl:row-span-2"
        >
          <Objeto
            nombre="libros"
            className="absolute right-4 top-4 h-36 w-36 sm:h-48 sm:w-48"
          />
          <span className="max-w-[16rem] text-4xl font-extrabold leading-tight">
            Subir material nuevo
          </span>
          <span className="mt-1 text-lg font-semibold">
            Una tarea, una clase, un video o un documento
          </span>
          <span className="mt-5 inline-flex min-h-14 items-center gap-2 self-start rounded-2xl bg-[#24104f] px-6 text-lg font-bold text-white">
            Empezar
            <ArrowRight className="h-5 w-5" aria-hidden />
          </span>
        </button>

        <Baldosa
          color="p-ambar"
          objeto="templo"
          numero={unidades.length}
          titulo="Mis unidades"
          detalle={`${recursos.length} materiales`}
          onClick={() => onIr({ id: "unidades", categoria: CATEGORIA_INICIAL })}
        />
        {uso && (
          <>
            <Baldosa
              color="p-verde"
              objeto="ojos"
              numero={uso.sesiones}
              titulo="Veces que entraron"
              detalle="Últimos 30 días"
              onClick={() => onIr({ id: "alumnos" })}
            />
            <Baldosa
              color="p-cielo"
              objeto="documento"
              numero={uso.documentos_abiertos}
              titulo="Documentos abiertos"
              detalle="Últimos 30 días"
              onClick={() => onIr({ id: "alumnos" })}
            />
            <Baldosa
              color="p-coral"
              objeto="claqueta"
              numero={uso.videos_vistos}
              titulo="Videos vistos"
              detalle="Últimos 30 días"
              onClick={() => onIr({ id: "alumnos" })}
            />
          </>
        )}
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
          <h2 className="mb-4 text-2xl font-extrabold">
            Lo último que subió
          </h2>
          <div className="space-y-3">
            {recientes.slice(0, 5).map((r) => (
              <MaterialFila
                key={r.id}
                recurso={r}
                detalle={`${fechaDeSubida(r.created_at)}, ${contenidoDe(r)}`}
                onClick={() => editar(r)}
              />
            ))}
            {recientes.length === 0 && (
              <p className="text-[var(--p-suave)]">
                Todavía no hay material. Empiece con “Subir material nuevo”.
              </p>
            )}
          </div>
        </section>

        {uso && (
          <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
            <GraficaVisitas porDia={uso.por_dia} />
            {sinAbrir.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xl font-extrabold">
                  Lo más nuevo que nadie ha abierto
                </h3>
                <p className="mt-1 text-[var(--p-suave)]">
                  “{sinAbrir[0].titulo}”
                  {sinAbrir[0].unidad_id &&
                    `, en ${tituloDe.get(sinAbrir[0].unidad_id) ?? "otra unidad"}`}
                  {sinAbrir.length > 1 && ` y ${sinAbrir.length - 1} más`}.
                </p>
                <Boton
                  tipo="suave"
                  className="mt-4 w-full"
                  onClick={() => onIr({ id: "alumnos" })}
                >
                  Ver la lista completa
                </Boton>
              </div>
            )}
          </section>
        )}
      </div>

      <div className="p-vidrio mt-4 rounded-[26px] p-3 lg:hidden">
        <MasOpciones onSalir={onSalir} />
      </div>
    </>
  );
}
