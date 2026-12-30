import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { UnidadBanner } from "@/components/unidad-banner";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { ProgresoUnidad } from "@/components/progreso-unidad";
import { CATEGORIAS } from "@/lib/categorias";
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
    .join(" · ");
  const { accent: color, onAccent } = CATEGORIAS[unidad.categoria];

  return (
    <Link
      href={`/${unidad.categoria}/unidad/${unidad.id}`}
      className="group block h-full"
    >
      <Card
        className="h-full min-w-0 gap-0 overflow-hidden p-0 ring-0 bg-ds-surface-container-lowest transition-all hover:-translate-y-1"
        style={{ boxShadow: "var(--card-shadow)" }}
      >
        <UnidadBanner
          imagenUrl={unidad.imagen_url}
          color={unidad.color}
          className="h-40"
        />

        <CardHeader className="pt-5">
          <CardTitle className="font-headline text-lg font-bold leading-tight text-ds-on-surface">
            {unidad.titulo}
          </CardTitle>
          {unidad.descripcion && (
            <CardDescription className="line-clamp-2 text-sm text-ds-on-surface-variant">
              {unidad.descripcion}
            </CardDescription>
          )}
          {/* Separada de la descripcion: sin el margen se lee como una tercera
              linea del texto en vez de como una nota al pie. */}
          <UltimaActualizacion
            creado={unidad.created_at}
            actualizado={unidad.updated_at}
            genero="f"
            className="mt-1.5 block"
          />
        </CardHeader>

        {/* Sin borde ni fondo propios: el sistema de diseno separa por tono,
            no por lineas. */}
        <div className="mt-auto px-4 pt-4">
          <ProgresoUnidad recursoIds={recursoIds} accent={color} />
        </div>

        <CardFooter className="flex-wrap items-center justify-between gap-3 border-0 bg-transparent px-4 pb-5 pt-2">
          <Badge variant="outline">
            <FileText className="h-3.5 w-3.5" />
            {cuenta}
          </Badge>
          <MarcaNuevo
            recursos={recursos}
            accent={color}
            onAccent={onAccent}
            contar
            className="mr-auto"
          />
          <span
            className="inline-flex items-center gap-1 text-sm font-semibold transition-transform group-hover:translate-x-0.5"
            style={{ color }}
          >
            Ver unidad
            <ArrowRight className="h-4 w-4" />
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
