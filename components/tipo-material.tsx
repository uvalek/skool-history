import { Objeto, type NombreObjeto } from "@/components/basicos";
import { tipoRecurso } from "@/lib/tipos-recurso";
import { cn } from "@/lib/utils";
import type { TipoRecurso } from "@/lib/types/database";

/** Cada tipo tiene su objeto y su color, iguales en el portal y en el panel. */
export const ASPECTO_TIPO: Record<
  TipoRecurso,
  { objeto: NombreObjeto; color: string }
> = {
  teoria: { objeto: "libro", color: "p-cielo" },
  actividad: { objeto: "tarea", color: "p-verde" },
  evaluacion: { objeto: "birrete", color: "p-coral" },
  referencia: { objeto: "pergamino", color: "p-ambar" },
};

export function IconoTipo({
  tipo,
  className,
}: {
  tipo: string | null;
  className?: string;
}) {
  const { objeto, color } = ASPECTO_TIPO[tipoRecurso(tipo).id];
  return (
    <span
      className={cn(
        "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
        color,
        className
      )}
    >
      <Objeto nombre={objeto} className="h-[72%] w-[72%]" />
    </span>
  );
}

/** El tipo escrito, para donde no va junto a su icono. */
export function EtiquetaTipo({
  tipo,
  className,
}: {
  tipo: string | null;
  className?: string;
}) {
  const t = tipoRecurso(tipo);
  const { objeto, color } = ASPECTO_TIPO[t.id];
  return (
    <span
      className={cn(
        "inline-flex min-h-10 items-center gap-2 rounded-2xl px-3 text-base font-bold",
        color,
        className
      )}
    >
      <Objeto nombre={objeto} className="h-7 w-7" />
      {t.label}
    </span>
  );
}
