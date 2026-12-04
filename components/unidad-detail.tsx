"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  FileText,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { VideoCarousel } from "@/components/video-carousel";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import { EtiquetaTipo } from "@/components/etiqueta-tipo";
import { BotonVisto } from "@/components/boton-visto";
import { guardarUltimo, leerUltimo } from "@/lib/progreso";
import { registrarVista } from "@/lib/vistas";
import { useVistos } from "@/lib/usar-progreso";
import { CATEGORIAS } from "@/lib/categorias";
import {
  TIPOS_RECURSO,
  TIPOS_RECURSO_ORDEN,
  tipoRecurso,
} from "@/lib/tipos-recurso";
import type { Recurso, Unidad } from "@/lib/types/database";

interface UnidadDetailProps {
  unidad: Unidad;
  recursos: Recurso[];
  /** Recurso que pidio la URL (?recurso=). Manda sobre el que se retoma. */
  recursoInicial?: string | null;
}


export function UnidadDetail({
  unidad,
  recursos,
  recursoInicial = null,
}: UnidadDetailProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const vistos = useVistos();
  const contenidoRef = useRef<HTMLElement>(null);

  // La lista se agrupa por tipo de material: la teoria primero, la
  // bibliografia al final. Antes todo venia seguido y el alumno no podia
  // distinguir una clase que debe estudiar de una referencia de consulta.
  //
  // El numero visible cuenta sobre la lista agrupada, no sobre el campo
  // 'orden': si numerara por 'orden' los grupos saldrian con numeros
  // salteados y pareceria que faltan recursos.
  const grupos = useMemo(() => {
    let n = 0;
    return TIPOS_RECURSO_ORDEN.map((tipo) => {
      const items = recursos
        .filter((r) => tipoRecurso(r.tipo).id === tipo)
        .map((recurso) => ({ recurso, index: n++ }));
      return { tipo, config: TIPOS_RECURSO[tipo], items };
    }).filter((g) => g.items.length > 0);
  }, [recursos]);

  // Orden en que se recorren con la lista: el mismo que se ve.
  const ordenados = useMemo(
    () => grupos.flatMap((g) => g.items.map((i) => i.recurso)),
    [grupos]
  );

  // Con un solo grupo el encabezado no separa nada y solo mete ruido.
  const mostrarEncabezados = grupos.length > 1;

  const selectedRecurso = ordenados[selectedIndex] || null;

  // Abre el recurso que pidio la URL o, si no pidio ninguno, retoma donde se
  // quedo. Va en un efecto y no en el estado inicial porque localStorage no
  // existe en el servidor: leerlo al construir el estado haria que el HTML del
  // servidor y el del cliente no coincidieran.
  useEffect(() => {
    const objetivo = recursoInicial || leerUltimo(unidad.id);
    if (!objetivo) return;
    const i = ordenados.findIndex((r) => r.id === objetivo);
    if (i > 0) setSelectedIndex(i);
  }, [unidad.id, ordenados, recursoInicial]);

  // Cuenta anonima para que la profesora sepa si el portal se usa. Va en un
  // efecto, no en el onClick, para que tambien cuente al llegar por un enlace
  // directo o al retomar donde se quedo.
  useEffect(() => {
    registrarVista({ categoria: unidad.categoria, unidadId: unidad.id });
  }, [unidad.id, unidad.categoria]);

  useEffect(() => {
    if (!selectedRecurso) return;
    registrarVista({
      categoria: unidad.categoria,
      unidadId: unidad.id,
      recursoId: selectedRecurso.id,
    });
  }, [unidad.id, unidad.categoria, selectedRecurso]);

  function seleccionar(index: number) {
    const recurso = ordenados[index];
    if (!recurso) return;

    setSelectedIndex(index);
    guardarUltimo(unidad.id, recurso.id);

    // Traer el contenido a la vista, pero solo si hace falta. Al pulsar
    // "Siguiente" se esta al final de un recurso largo y sin esto el
    // siguiente empezaba fuera de pantalla; en cambio, si el contenido ya
    // esta arriba, mover la pagina seria un salto gratuito.
    const el = contenidoRef.current;
    if (el && el.getBoundingClientRect().top < 0) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // Recorrido secuencial, en el orden que se ve en la lista.
  const anterior = selectedIndex > 0 ? ordenados[selectedIndex - 1] : null;
  const siguiente =
    selectedIndex < ordenados.length - 1
      ? ordenados[selectedIndex + 1]
      : null;
  const c = CATEGORIAS[unidad.categoria];
  // Forma que espera VideoCarousel y el resto de la vista.
  const theme = {
    accent: c.accent,
    accentText: c.onAccent,
    accentLight: c.light,
    accentLightText: c.onLight,
    linkColor: c.accent,
    downloadBg: c.light,
    downloadText: c.onLight,
  };

  // Las URLs pueden traer huecos vacios de los formularios del panel.
  const videos = selectedRecurso?.urls_video.filter(Boolean) ?? [];
  const archivos = selectedRecurso?.urls_recurso.filter(Boolean) ?? [];

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col">
      {/* Breadcrumb */}
      <div className="border-b ghost-border bg-ds-surface-container-low px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-2 text-sm">
          <Link
            href={`/${unidad.categoria}`}
            className="flex items-center gap-1 hover:underline"
            style={{ color: theme.linkColor }}
          >
            <ArrowLeft className="h-4 w-4" />
            {c.label}
          </Link>
          <span className="text-ds-on-surface-variant">/</span>
          <span className="font-medium text-ds-on-surface">
            {unidad.titulo}
          </span>
        </div>
      </div>

      {/* Layout principal */}
      <div className="unidad-layout mx-auto w-full max-w-7xl flex-1">
        {/* Sidebar - Lista de recursos */}
        <aside className="border-b md:border-b-0 md:border-r ghost-border bg-ds-surface-container-low overflow-y-auto">
          <div className="p-4">
            <h2 className="font-headline text-sm font-semibold text-ds-on-surface-variant uppercase tracking-wider">
              Contenido de la unidad
            </h2>
            <UltimaActualizacion
              creado={unidad.created_at}
              actualizado={unidad.updated_at}
              genero="f"
              className="mb-3 mt-1 block"
            />
            <div className="space-y-1">
              {grupos.map((grupo) => {
                const IconoGrupo = grupo.config.icono;
                return (
                  <div
                    key={grupo.tipo}
                    className={
                      mostrarEncabezados ? "pt-4 first:pt-0" : undefined
                    }
                  >
                    {mostrarEncabezados && (
                      <div className="mb-1 flex items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-ds-on-surface-variant">
                        <IconoGrupo className="h-3 w-3" />
                        {grupo.config.plural}
                      </div>
                    )}
                    <div className="space-y-1">
                      {grupo.items.map(({ recurso, index }) => (
                        <button
                          key={recurso.id}
                          onClick={() => seleccionar(index)}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition-all"
                          style={
                            selectedIndex === index
                              ? {
                                  backgroundColor: theme.accentLight,
                                  color: theme.accentLightText,
                                }
                              : undefined
                          }
                        >
                          <span
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                            style={
                              selectedIndex === index
                                ? {
                                    backgroundColor: theme.accent,
                                    color: theme.accentText,
                                  }
                                : {
                                    backgroundColor:
                                      "var(--ds-surface-container-highest)",
                                    color: "var(--ds-on-surface-variant)",
                                  }
                            }
                          >
                            {index + 1}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm font-medium">
                            {recurso.titulo}
                          </span>
                          {vistos[recurso.id] && (
                            <Check
                              className="h-4 w-4 shrink-0"
                              strokeWidth={3}
                              style={
                                selectedIndex === index
                                  ? undefined
                                  : { color: theme.accent }
                              }
                              aria-label="Visto"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Contenido principal - Video/Links */}
        <main ref={contenidoRef} className="min-w-0 p-6 md:p-8">
          {selectedRecurso ? (
            <div className="space-y-6">
              <div>
                <EtiquetaTipo
                  tipo={selectedRecurso.tipo}
                  className="mb-2"
                />
                <h1 className="font-headline text-2xl font-bold text-ds-on-surface">
                  {selectedRecurso.titulo}
                </h1>
                <UltimaActualizacion
                  creado={selectedRecurso.created_at}
                  actualizado={selectedRecurso.updated_at}
                  className="mt-1 block"
                />
                {/* Una referencia no se "termina": es material de consulta y
                    no entra en la barra de progreso, asi que ofrecer el boton
                    seria prometer un avance que nunca se moveria. */}
                {tipoRecurso(selectedRecurso.tipo).cuenta && (
                  <BotonVisto
                    recursoId={selectedRecurso.id}
                    accent={theme.accent}
                    onAccent={theme.accentText}
                    className="mt-3"
                  />
                )}
              </div>

              {/* Videos: uno embebido, con carrusel si hay varios */}
              <VideoCarousel
                key={selectedRecurso.id}
                videos={videos}
                titulo={selectedRecurso.titulo}
                theme={theme}
              />

              {/* Material descargable, justo debajo de los videos */}
              {archivos.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-ds-on-surface-variant">
                    Material descargable
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {archivos.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors"
                        style={{
                          backgroundColor: theme.downloadBg,
                          color: theme.downloadText,
                        }}
                      >
                        <Download className="mr-1 h-4 w-4" />
                        {archivos.length > 1
                          ? `Recurso ${i + 1}`
                          : "Descargar Recurso"}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Descripción */}
              {selectedRecurso.descripcion && (
                <div className="rounded-xl bg-ds-surface-container-low p-5 prose-ds text-sm">
                  <ReactMarkdown>{selectedRecurso.descripcion}</ReactMarkdown>
                </div>
              )}

              {/* Paso al siguiente recurso. Hasta ahora el unico camino era
                  volver a la lista, y en el telefono esa lista esta arriba
                  del todo: avanzar costaba subir, buscar y bajar otra vez.
                  Se muestra el titulo del destino y no solo una flecha,
                  porque saber que viene despues es parte de decidir si
                  seguir ahora o dejarlo aqui. */}
              <nav className="flex flex-wrap items-stretch justify-between gap-3 border-t ghost-border pt-6">
                {anterior ? (
                  <button
                    type="button"
                    onClick={() => seleccionar(selectedIndex - 1)}
                    className="group flex min-w-0 max-w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-ds-surface-container-low sm:max-w-[48%]"
                  >
                    <ArrowLeft className="h-4 w-4 shrink-0 text-ds-on-surface-variant transition-transform group-hover:-translate-x-0.5" />
                    <span className="min-w-0">
                      <span className="block text-xs text-ds-on-surface-variant">
                        Anterior
                      </span>
                      <span className="block truncate text-sm font-semibold text-ds-on-surface">
                        {anterior.titulo}
                      </span>
                    </span>
                  </button>
                ) : (
                  // Hueco para que el boton de seguir no se vaya a la
                  // izquierda cuando este es el primer recurso.
                  <span aria-hidden />
                )}

                {siguiente ? (
                  <button
                    type="button"
                    onClick={() => seleccionar(selectedIndex + 1)}
                    className="group ml-auto flex min-w-0 max-w-full items-center gap-2 rounded-xl px-3 py-2 text-right transition-colors hover:bg-ds-surface-container-low sm:max-w-[48%]"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs text-ds-on-surface-variant">
                        Siguiente
                      </span>
                      <span className="block truncate text-sm font-semibold text-ds-on-surface">
                        {siguiente.titulo}
                      </span>
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ds-on-surface-variant transition-transform group-hover:translate-x-0.5" />
                  </button>
                ) : (
                  // Final de la unidad. Sin esto el ultimo recurso era un
                  // callejon sin salida; no dice "terminaste" porque haber
                  // llegado al final de la lista no es haberla estudiado.
                  <Link
                    href={`/${unidad.categoria}`}
                    className="ml-auto inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors hover:bg-ds-surface-container-low"
                    style={{ color: theme.linkColor }}
                  >
                    Volver a {c.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </nav>
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="text-center text-ds-on-surface-variant">
                <FileText className="mx-auto mb-3 h-12 w-12" />
                <p>Selecciona un recurso de la lista</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
