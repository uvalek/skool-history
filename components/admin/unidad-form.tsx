"use client";

import { ArrowRight, FolderOpen, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BannerPicker } from "@/components/admin/banner-picker";
import { FOLDER_COLORS } from "@/lib/folder-colors";
import { CATEGORIAS, CATEGORIAS_ORDEN } from "@/lib/categorias";
import type { Categoria, UnidadColor } from "@/lib/types/database";

function ColorPicker({
  value,
  onChange,
}: {
  value: UnidadColor;
  onChange: (c: UnidadColor) => void;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-ds-on-surface-variant">
        Color del icono
      </label>
      <div className="flex flex-wrap gap-2">
        {FOLDER_COLORS.map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.label}
            aria-label={c.label}
            onClick={() => onChange(c.value)}
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-all ${
              value === c.value
                ? "ring-2 ring-ds-primary ring-offset-2 ring-offset-ds-surface-container-low scale-110"
                : "hover:scale-105"
            }`}
            style={{ backgroundColor: c.bgHex }}
          >
            <FolderOpen className="h-4 w-4" style={{ color: c.iconHex }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export interface UnidadFormValues {
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  color: UnidadColor;
  imagenUrl: string | null;
}

interface UnidadFormProps {
  values: UnidadFormValues;
  onChange: (v: UnidadFormValues) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  editando: boolean;
  /** Solo al editar: lleva al contenido de la unidad (videos y archivos). */
  onEditarRecursos?: () => void;
  recursoCount?: number;
}

export function UnidadForm({
  values,
  onChange,
  onSubmit,
  onCancel,
  editando,
  onEditarRecursos,
  recursoCount = 0,
}: UnidadFormProps) {
  const set = <K extends keyof UnidadFormValues>(
    key: K,
    value: UnidadFormValues[K]
  ) => onChange({ ...values, [key]: value });

  return (
    <Card className="mb-8 ring-0 admin-card shadow-editorial">
      <CardHeader>
        <CardTitle className="font-headline text-ds-on-surface">
          {editando ? "Editar Unidad" : "Nueva Unidad"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-ds-on-surface-variant">
              Titulo de la Unidad
            </label>
            <Input
              value={values.titulo}
              onChange={(e) => set("titulo", e.target.value)}
              placeholder="Ej: Unidad 1 - La Revolucion Industrial"
              required
              className="bg-ds-surface-container-highest border-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ds-on-surface-variant">
              Descripcion (opcional)
            </label>
            <Input
              value={values.descripcion}
              onChange={(e) => set("descripcion", e.target.value)}
              placeholder="Breve descripcion de la unidad"
              className="bg-ds-surface-container-highest border-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-ds-on-surface-variant">
              Categoria
            </label>
            <Select
              value={values.categoria}
              onValueChange={(v) => set("categoria", v as Categoria)}
            >
              <SelectTrigger className="bg-ds-surface-container-highest border-none">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIAS_ORDEN.map((id) => (
                  <SelectItem key={id} value={id}>
                    {CATEGORIAS[id].label}
                    {/* Mover una unidad a una categoria apagada la saca del
                        sitio publico, y eso no se puede saber solo por el
                        nombre. */}
                    {!CATEGORIAS[id].visible && (
                      <span className="ml-2 text-xs text-ds-on-surface-variant">
                        (oculta)
                      </span>
                    )}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ColorPicker
            value={values.color}
            onChange={(c) => set("color", c)}
          />

          <BannerPicker
            value={values.imagenUrl}
            onChange={(url) => set("imagenUrl", url)}
            color={values.color}
          />

          {/* Los campos de arriba son la "portada" de la unidad; el contenido
              que ven los alumnos vive un nivel adentro, y sin esto no era
              evidente como llegar. */}
          {onEditarRecursos && (
            <div className="rounded-xl bg-ds-surface-container-highest p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-ds-surface-container-lowest">
                    <Layers className="h-5 w-5 text-ds-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ds-on-surface">
                      Contenido de la unidad
                    </p>
                    <p className="text-xs text-ds-on-surface-variant">
                      {recursoCount === 0
                        ? "Aun no tiene material"
                        : `${recursoCount} material${
                            recursoCount === 1 ? "" : "es"
                          } con videos y documentos`}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  onClick={onEditarRecursos}
                  className="rounded-full bg-ds-secondary text-ds-on-secondary hover:bg-ds-secondary-dim"
                >
                  Editar el material
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              className="rounded-full bg-ds-primary text-ds-on-primary hover:bg-ds-primary-dim"
            >
              {editando ? "Guardar Cambios" : "Crear Unidad"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              className="rounded-full text-ds-on-surface-variant"
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
