"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { BannerPicker } from "@/components/admin/banner-picker";
import {
  BarraGuardar,
  Paso,
  Problema,
} from "@/components/admin/form-material";
import { Boton } from "@/components/admin/piezas";
import { CATEGORIAS, CATEGORIAS_ORDEN } from "@/lib/categorias";
import { FOLDER_COLORS } from "@/lib/folder-colors";
import { cn } from "@/lib/utils";
import type { Categoria, Unidad, UnidadColor } from "@/lib/types/database";

export interface ValoresUnidad {
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  color: UnidadColor;
  imagen_url: string | null;
}

export function FormUnidad({
  unidad,
  categoria,
  onGuardar,
  onCancelar,
  onEliminar,
  onTocado,
}: {
  unidad?: Unidad;
  categoria: Categoria;
  onGuardar: (v: ValoresUnidad) => Promise<void>;
  onCancelar: () => void;
  onEliminar?: () => void;
  onTocado: () => void;
}) {
  const [v, setV] = useState<ValoresUnidad>({
    titulo: unidad?.titulo ?? "",
    descripcion: unidad?.descripcion ?? "",
    categoria: unidad?.categoria ?? categoria,
    color: unidad?.color || "purple",
    imagen_url: unidad?.imagen_url ?? null,
  });
  const [revisar, setRevisar] = useState(false);
  const [guardando, setGuardando] = useState(false);

  function cambiar(parte: Partial<ValoresUnidad>) {
    onTocado();
    setV((antes) => ({ ...antes, ...parte }));
  }

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!v.titulo.trim()) {
      setRevisar(true);
      window.scrollTo(0, 0);
      return;
    }
    setGuardando(true);
    await onGuardar({ ...v, titulo: v.titulo.trim() });
    setGuardando(false);
  }

  return (
    <form onSubmit={guardar} noValidate className="space-y-4">
      <Paso titulo="¿Cómo se llama la unidad?">
        <input
          className="p-campo"
          aria-label="Nombre de la unidad"
          value={v.titulo}
          onChange={(e) => cambiar({ titulo: e.target.value })}
          placeholder="Por ejemplo: Unidad 5. El mundo actual"
        />
        {revisar && !v.titulo.trim() && (
          <Problema>Falta escribir el nombre.</Problema>
        )}
      </Paso>

      <Paso titulo="Descripción" ayuda="Una frase corta. Puede dejarla vacía.">
        <input
          className="p-campo"
          aria-label="Descripción"
          value={v.descripcion}
          onChange={(e) => cambiar({ descripcion: e.target.value })}
          placeholder="De qué trata la unidad"
        />
      </Paso>

      <Paso titulo="¿Para qué grupo es?">
        <select
          className="p-campo"
          aria-label="Grupo"
          value={v.categoria}
          onChange={(e) => cambiar({ categoria: e.target.value as Categoria })}
        >
          {CATEGORIAS_ORDEN.map((id) => (
            <option key={id} value={id}>
              {CATEGORIAS[id].label}
              {CATEGORIAS[id].visible ? "" : " (oculta: los alumnos no la ven)"}
            </option>
          ))}
        </select>
      </Paso>

      <Paso titulo="Color">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FOLDER_COLORS.map((c) => {
            const activo = v.color === c.value;
            return (
              <button
                key={c.value}
                type="button"
                aria-pressed={activo}
                onClick={() => cambiar({ color: c.value })}
                style={{ backgroundColor: c.bgHex, color: c.iconHex }}
                className={cn(
                  "flex min-h-14 items-center justify-center gap-2 rounded-2xl px-3 font-bold",
                  activo && "ring-4 ring-[var(--p-acento)]"
                )}
              >
                {activo && <Check className="h-5 w-5" aria-hidden />}
                {c.label}
              </button>
            );
          })}
        </div>
      </Paso>

      <Paso
        titulo="Imagen de portada"
        ayuda="Es opcional. Sin imagen, la tarjeta lleva el color que eligió."
      >
        <BannerPicker
          value={v.imagen_url}
          onChange={(imagen_url) => cambiar({ imagen_url })}
          color={v.color}
        />
      </Paso>

      <BarraGuardar
        texto={unidad ? "Guardar cambios" : "Crear unidad"}
        guardando={guardando}
        onCancelar={onCancelar}
      />

      {onEliminar && (
        <div className="pt-6">
          <Boton tipo="peligro" onClick={onEliminar}>
            Eliminar esta unidad
          </Boton>
        </div>
      )}
    </form>
  );
}
