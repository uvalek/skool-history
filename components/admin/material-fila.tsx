import { ChevronRight } from "lucide-react";
import { Objeto, type NombreObjeto } from "@/components/admin/piezas";
import { tipoRecurso } from "@/lib/tipos-recurso";
import { cn } from "@/lib/utils";
import type { Recurso, TipoRecurso } from "@/lib/types/database";

export const ASPECTO_TIPO: Record<
  TipoRecurso,
  { objeto: NombreObjeto; color: string }
> = {
  teoria: { objeto: "libro", color: "p-cielo" },
  actividad: { objeto: "tarea", color: "p-verde" },
  evaluacion: { objeto: "birrete", color: "p-coral" },
  referencia: { objeto: "pergamino", color: "p-ambar" },
};

export const plural = (n: number, uno: string, varios: string) =>
  `${n} ${n === 1 ? uno : varios}`;

/** "1 video y 2 documentos" */
export function contenidoDe(r: Recurso): string {
  const v = r.urls_video.filter(Boolean).length;
  const d = r.urls_recurso.filter(Boolean).length;
  const partes = [
    v > 0 && plural(v, "video", "videos"),
    d > 0 && plural(d, "documento", "documentos"),
  ].filter(Boolean);
  return partes.length ? partes.join(" y ") : "Solo texto";
}

/** Un material en cualquier lista del panel. Toda la fila se toca. */
export function MaterialFila({
  recurso,
  detalle,
  estado,
  accion = "Editar",
  onClick,
}: {
  recurso: Recurso;
  detalle: string;
  estado?: React.ReactNode;
  accion?: string;
  onClick: () => void;
}) {
  const tipo = tipoRecurso(recurso.tipo);
  const { objeto, color } = ASPECTO_TIPO[tipo.id];
  return (
    <button
      type="button"
      onClick={onClick}
      className="p-carta p-toca flex w-full items-center gap-4 !rounded-[22px] p-3 pr-4 text-left"
    >
      <span
        className={cn(
          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
          color
        )}
      >
        <Objeto nombre={objeto} className="h-10 w-10" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold leading-snug [overflow-wrap:anywhere]">
          {recurso.titulo}
        </span>
        <span className="block text-base text-[var(--p-suave)]">
          {tipo.label} · {detalle}
        </span>
        {estado}
      </span>
      <span className="hidden shrink-0 items-center gap-1 font-bold text-[var(--p-acento-fuerte)] sm:flex">
        {accion}
        <ChevronRight className="h-5 w-5" aria-hidden />
      </span>
    </button>
  );
}
