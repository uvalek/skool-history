"use client";

import { useState } from "react";
import { ExternalLink, Plus, X } from "lucide-react";
import { MarkdownEditor } from "@/components/markdown-editor";
import { ASPECTO_TIPO } from "@/components/admin/material-fila";
import { Boton, Objeto, claseBoton } from "@/components/admin/piezas";
import { CATEGORIAS, CATEGORIAS_ORDEN } from "@/lib/categorias";
import {
  completarEnlace,
  esEnlace,
  idDeYouTube,
  normalizarVideo,
} from "@/lib/enlaces";
import {
  sugerirTipo,
  TIPO_POR_DEFECTO,
  TIPOS_RECURSO,
  TIPOS_RECURSO_ORDEN,
} from "@/lib/tipos-recurso";
import { cn } from "@/lib/utils";
import type { Recurso, TipoRecurso, Unidad } from "@/lib/types/database";

export interface ValoresMaterial {
  unidadId: string;
  titulo: string;
  descripcion: string;
  tipo: TipoRecurso;
  urls_video: string[];
  urls_recurso: string[];
}

export function Paso({
  titulo,
  ayuda,
  children,
}: {
  titulo: string;
  ayuda?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="p-vidrio rounded-[28px] p-5 sm:p-6">
      <h2 className="text-2xl font-extrabold">{titulo}</h2>
      {ayuda && <p className="mt-1 text-[var(--p-suave)]">{ayuda}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** El problema se dice junto al campo, con lo que hay que hacer. */
export function Problema({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="mt-2 rounded-2xl bg-[var(--p-peligro-suave)] px-4 py-2.5 font-bold text-[var(--p-peligro)]"
    >
      {children}
    </p>
  );
}

function Enlaces({
  tipo,
  urls,
  onChange,
  revisar,
}: {
  tipo: "video" | "documento";
  urls: string[];
  onChange: (urls: string[]) => void;
  /** Ya se intento guardar: ahora si se marcan los enlaces mal puestos. */
  revisar: boolean;
}) {
  const video = tipo === "video";
  const poner = (i: number, v: string) =>
    onChange(urls.map((u, j) => (j === i ? v : u)));

  return (
    <div className="space-y-4">
      {urls.map((url, i) => {
        const id = video ? idDeYouTube(url) : null;
        const valido = esEnlace(url);
        return (
          <div key={i}>
            <div className="flex flex-wrap gap-2">
              <input
                className="p-campo min-w-0 flex-1 basis-60"
                value={url}
                inputMode="url"
                aria-label={`Enlace del ${tipo} ${i + 1}`}
                placeholder={
                  video
                    ? "Pegue aquí el enlace de YouTube"
                    : "Pegue aquí el enlace de Google Drive"
                }
                onChange={(e) => poner(i, e.target.value)}
                onBlur={() => {
                  const listo = video
                    ? normalizarVideo(url)
                    : completarEnlace(url);
                  if (listo !== url) poner(i, listo);
                }}
              />
              {valido && !video && (
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className={claseBoton("suave", "px-4")}
                >
                  <ExternalLink className="h-5 w-5" aria-hidden />
                  Probar
                </a>
              )}
              {(urls.length > 1 || url) && (
                <Boton
                  tipo="suave"
                  className="px-4"
                  aria-label={`Quitar el ${tipo} ${i + 1}`}
                  onClick={() =>
                    onChange(
                      urls.length > 1 ? urls.filter((_, j) => j !== i) : [""]
                    )
                  }
                >
                  <X className="h-5 w-5" aria-hidden />
                  Quitar
                </Boton>
              )}
            </div>
            {id && (
              <div className="mt-2 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`}
                  alt=""
                  className="aspect-video w-40 rounded-2xl object-cover"
                />
                <span className="font-bold text-[var(--p-bien)]">
                  Video encontrado
                </span>
              </div>
            )}
            {url && !valido && revisar && (
              <Problema>
                Este enlace no está completo. Cópielo otra vez desde la barra
                de arriba del navegador.
              </Problema>
            )}
            {video && valido && !id && (
              <Problema>
                Este enlace no parece un video de YouTube, y los alumnos no
                podrían verlo aquí. Si es un archivo, póngalo en Documentos.
              </Problema>
            )}
          </div>
        );
      })}
      <Boton tipo="suave" onClick={() => onChange([...urls, ""])}>
        <Plus className="h-5 w-5" aria-hidden />
        Agregar otro {tipo}
      </Boton>
    </div>
  );
}

export function FormMaterial({
  recurso,
  unidadId,
  unidades,
  onGuardar,
  onCancelar,
  onEliminar,
  onTocado,
}: {
  recurso?: Recurso;
  unidadId?: string;
  unidades: Unidad[];
  onGuardar: (v: ValoresMaterial) => Promise<void>;
  onCancelar: () => void;
  onEliminar?: () => void;
  onTocado: () => void;
}) {
  const [v, setV] = useState<ValoresMaterial>({
    unidadId: recurso?.unidad_id ?? unidadId ?? "",
    titulo: recurso?.titulo ?? "",
    descripcion: recurso?.descripcion ?? "",
    tipo: recurso?.tipo ?? TIPO_POR_DEFECTO,
    urls_video: recurso?.urls_video.length ? recurso.urls_video : [""],
    urls_recurso: recurso?.urls_recurso.length ? recurso.urls_recurso : [""],
  });
  // El tipo se deduce del titulo hasta que ella elija uno. Dieciseis tareas
  // acabaron como "Teoria" porque era lo que venia marcado.
  const [tipoElegido, setTipoElegido] = useState(Boolean(recurso));
  const [revisar, setRevisar] = useState(false);
  const [guardando, setGuardando] = useState(false);

  function cambiar(parte: Partial<ValoresMaterial>) {
    onTocado();
    setV((antes) => ({ ...antes, ...parte }));
  }

  const limpio: ValoresMaterial = {
    ...v,
    titulo: v.titulo.trim(),
    urls_video: v.urls_video.map(normalizarVideo).filter(Boolean),
    urls_recurso: v.urls_recurso.map(completarEnlace).filter(Boolean),
  };
  const enlacesBien = [...limpio.urls_video, ...limpio.urls_recurso].every(
    esEnlace
  );
  const listo = Boolean(limpio.unidadId && limpio.titulo) && enlacesBien;

  async function guardar(e: React.FormEvent) {
    e.preventDefault();
    if (!listo) {
      setRevisar(true);
      // Lleva a la vista el primer problema; en un formulario largo puede
      // haber quedado muy arriba.
      requestAnimationFrame(() =>
        document
          .querySelector("form [role=alert]")
          ?.scrollIntoView({ block: "center" })
      );
      return;
    }
    setGuardando(true);
    await onGuardar(limpio);
    setGuardando(false);
  }

  return (
    <form onSubmit={guardar} noValidate className="space-y-4">
      {!recurso && (
        <Paso titulo="¿En qué unidad va?">
          <select
            className="p-campo"
            aria-label="Unidad"
            value={v.unidadId}
            onChange={(e) => cambiar({ unidadId: e.target.value })}
          >
            <option value="">Elija una unidad</option>
            {CATEGORIAS_ORDEN.map((c) => {
              const suyas = unidades
                .filter((u) => u.categoria === c)
                .sort((a, b) => a.orden - b.orden);
              return suyas.length ? (
                <optgroup
                  key={c}
                  label={`${CATEGORIAS[c].label}${CATEGORIAS[c].visible ? "" : " (oculta)"}`}
                >
                  {suyas.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.titulo}
                    </option>
                  ))}
                </optgroup>
              ) : null;
            })}
          </select>
          {revisar && !v.unidadId && (
            <Problema>Falta elegir la unidad.</Problema>
          )}
        </Paso>
      )}

      <Paso titulo="¿Cómo se llama?">
        <input
          className="p-campo"
          aria-label="Nombre del material"
          value={v.titulo}
          onChange={(e) =>
            cambiar({
              titulo: e.target.value,
              ...(tipoElegido ? {} : { tipo: sugerirTipo(e.target.value) }),
            })
          }
          placeholder="Por ejemplo: Tarea 5. La Guerra Fría"
        />
        {revisar && !limpio.titulo && (
          <Problema>Falta escribir el nombre.</Problema>
        )}
      </Paso>

      <Paso titulo="¿Qué es?" ayuda={TIPOS_RECURSO[v.tipo].descripcion}>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {TIPOS_RECURSO_ORDEN.map((id) => {
            const activo = v.tipo === id;
            const { objeto, color } = ASPECTO_TIPO[id];
            return (
              <button
                key={id}
                type="button"
                aria-pressed={activo}
                onClick={() => {
                  setTipoElegido(true);
                  cambiar({ tipo: id });
                }}
                className={cn(
                  "flex min-h-20 items-center gap-3 rounded-[22px] px-4 text-left text-lg font-bold max-sm:flex-col max-sm:justify-center max-sm:gap-1 max-sm:py-3",
                  activo
                    ? `${color} ring-4 ring-[var(--p-acento)]`
                    : "p-carta p-toca"
                )}
              >
                <Objeto nombre={objeto} className="h-11 w-11" />
                {TIPOS_RECURSO[id].label}
              </button>
            );
          })}
        </div>
      </Paso>

      <Paso
        titulo="Documentos"
        ayuda="En Google Drive toque Compartir, elija “Cualquier persona con el enlace” y copie el enlace."
      >
        <Enlaces
          tipo="documento"
          urls={v.urls_recurso}
          onChange={(urls_recurso) => cambiar({ urls_recurso })}
          revisar={revisar}
        />
      </Paso>

      <Paso titulo="Videos" ayuda="Puede dejarlo vacío si no hay video.">
        <Enlaces
          tipo="video"
          urls={v.urls_video}
          onChange={(urls_video) => cambiar({ urls_video })}
          revisar={revisar}
        />
      </Paso>

      <Paso
        titulo="Instrucciones para los alumnos"
        ayuda="Puede dejarlo vacío."
      >
        <MarkdownEditor
          value={v.descripcion}
          onChange={(descripcion) => cambiar({ descripcion })}
          placeholder="Escriba aquí lo que tienen que leer o hacer"
        />
      </Paso>

      <BarraGuardar
        texto={recurso ? "Guardar cambios" : "Publicar material"}
        guardando={guardando}
        onCancelar={onCancelar}
      />

      {onEliminar && (
        <div className="pt-6">
          <Boton tipo="peligro" onClick={onEliminar}>
            Eliminar este material
          </Boton>
        </div>
      )}
    </form>
  );
}

/** Siempre a la vista: no hay que ir a buscar donde se guarda. */
export function BarraGuardar({
  texto,
  guardando,
  onCancelar,
}: {
  texto: string;
  guardando: boolean;
  onCancelar: () => void;
}) {
  return (
    <div className="p-barra-guardar p-vidrio sticky z-20 flex flex-wrap gap-3 rounded-[26px] p-3">
      <Boton type="submit" disabled={guardando} className="flex-1 sm:flex-none sm:px-10">
        {guardando ? "Guardando…" : texto}
      </Boton>
      <Boton tipo="suave" onClick={onCancelar} disabled={guardando}>
        Cancelar
      </Boton>
    </div>
  );
}
