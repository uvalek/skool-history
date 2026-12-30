import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { Portada } from "@/components/portada";
import { ProgresoUnidad } from "@/components/progreso-unidad";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import type { Unidad } from "@/lib/types/database";

interface UnidadCardProps {
  unidad: Unidad;
  /** Ids de los recursos que cuentan como avance (todo menos las
      referencias): cruzados con lo que el alumno lleva visto, dan la barra. */
  recursoIds: string[];
  /** Todos sus recursos, para avisar cuantos son nuevos para el alumno. */
  recursos: { id: string; created_at: string }[];
  /** Cuanto material tiene la unidad en total, referencias incluidas. */
  recursoCount: number;
}

export function UnidadCard({
  unidad,
  recursoIds,
  recursos,
  recursoCount,
}: UnidadCardProps) {
  // Las referencias se cuentan aparte: "20 materiales" asusta y no distingue lo
  // que hay que hacer de lo que es de consulta.
  const referencias = recursoCount - recursoIds.length;
  const cuenta = [
    recursoIds.length > 0 &&
      `${recursoIds.length} ${recursoIds.length === 1 ? "material" : "materiales"}`,
    referencias > 0 &&
      `${referencias} ${referencias === 1 ? "referencia" : "referencias"}`,
  ]
    .filter(Boolean)
    .join(" y ");

  return (
    <Link
      href={`/${unidad.categoria}/unidad/${unidad.id}`}
      className="p-vidrio relative flex h-full flex-col overflow-hidden rounded-[28px] transition-transform hover:-translate-y-1 active:scale-[0.99]"
    >
      <Portada unidad={unidad} className="h-36 w-full" />
      <MarcaNuevo
        recursos={recursos}
        contar
        className="absolute right-4 top-4"
      />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-extrabold [overflow-wrap:anywhere]">
          {unidad.titulo}
        </h3>
        {unidad.descripcion && (
          <p className="mt-1 line-clamp-2 text-base text-[var(--p-suave)]">
            {unidad.descripcion}
          </p>
        )}
        <p className="mt-2 font-semibold">{cuenta}</p>
        <UltimaActualizacion
          creado={unidad.created_at}
          actualizado={unidad.updated_at}
          genero="f"
        />
        <div className="mt-auto pt-3">
          <ProgresoUnidad recursoIds={recursoIds} />
          <span className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--p-acento)] px-5 font-bold text-white">
            Abrir unidad
            <ArrowRight className="h-5 w-5" aria-hidden />
          </span>
        </div>
      </div>
    </Link>
  );
}
