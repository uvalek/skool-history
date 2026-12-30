"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import { EtiquetaTipo } from "@/components/etiqueta-tipo";
import type { Recurso } from "@/lib/types/database";

interface RecursoListItemProps {
  recurso: Recurso;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
}

export function RecursoListItem({
  recurso,
  index,
  onEdit,
  onDelete,
}: RecursoListItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: recurso.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <Card className="ring-0 admin-card shadow-editorial">
        <CardContent className="flex items-center justify-between gap-3 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              {...attributes}
              {...listeners}
              className="cursor-grab touch-none text-ds-on-surface-variant transition-colors hover:text-ds-primary active:cursor-grabbing"
              aria-label="Reordenar material"
            >
              <GripVertical className="h-5 w-5" />
            </button>
            <span className="hidden h-8 w-8 shrink-0 items-center sm:flex justify-center rounded-full bg-ds-surface-container-highest text-sm font-semibold text-ds-on-surface-variant">
              {index + 1}
            </span>
            <div className="min-w-0">
              {/* En el telefono el titulo va entero y la etiqueta abajo: en una
                  sola linea todas las tareas se leian "Tare...". */}
              <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
                <h3 className="line-clamp-3 font-headline font-semibold text-ds-on-surface sm:line-clamp-1">
                  {recurso.titulo}
                </h3>
                <EtiquetaTipo tipo={recurso.tipo} />
              </div>
              <p className="mt-1 text-xs text-ds-on-surface-variant sm:mt-0">
                {recurso.urls_video.filter(Boolean).length} video(s)
                {" · "}
                {recurso.urls_recurso.filter(Boolean).length} documento(s)
                {" · "}
                <UltimaActualizacion
                  creado={recurso.created_at}
                  actualizado={recurso.updated_at}
                />
              </p>
            </div>
          </div>
          <div className="flex shrink-0 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={onEdit}
              className="text-ds-primary"
              aria-label="Editar material"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={onDelete}
              className="text-ds-error"
              aria-label="Eliminar material"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
