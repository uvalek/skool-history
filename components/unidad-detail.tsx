"use client";

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  List,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { VideoCarousel } from "@/components/video-carousel";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import { EtiquetaTipo } from "@/components/etiqueta-tipo";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { guardarUltimo, marcarAbierto } from "@/lib/progreso";
import { registrarVista } from "@/lib/vistas";
import { useUltimo, useVistos } from "@/lib/usar-progreso";
import { CATEGORIAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";
import {
  TIPOS_RECURSO,
  TIPOS_RECURSO_ORDEN,
  tipoRecurso,
} from "@/lib/tipos-recurso";
import type { Recurso, TipoRecurso, Unidad } from "@/lib/types/database";

interface UnidadDetailProps {
  unidad: Unidad;
  recursos: Recurso[];
}


export function UnidadDetail({ unidad, recursos }: UnidadDetailProps) {
  const vistos = useVistos();
  const ultimo = useUltimo(unidad.id);
  const contenidoRef = useRef<HTMLElement>(null);
  // Que recurso esta abierto vive en la direccion, no en el estado: asi el
  // boton "atras" del telefono regresa a la lista en vez de sacar al alumno de
  // la unidad, y cualquier recurso se puede compartir con su enlace.
  const recursoId = useSearchParams().get("recurso");

  // El orden es el que puso la profesora, con las referencias al final. No se
  // agrupa por tipo a proposito: separaria "Tarea 9" de sus ejemplos y de la
  // lectura que va con ella. El tipo se ve en el icono y con los filtros.
  const { ordenados, tipos } = useMemo(() => {
    const esReferencia = (r: Recurso) => tipoRecurso(r.tipo).id === "referencia";
    return {
      ordenados: [
        ...recursos.filter((r) => !esReferencia(r)),
        ...recursos.filter(esReferencia),
      ],
      tipos: TIPOS_RECURSO_ORDEN.filter((t) =>
        recursos.some((r) => tipoRecurso(r.tipo).id === t)
      ),
    };
  }, [recursos]);

  const [filtro, setFiltro] = useState<TipoRecurso | null>(null);
  const enLista = filtro
    ? ordenados.filter((r) => tipoRecurso(r.tipo).id === filtro)
    : ordenados;

  // -1 cuando no hay ninguno elegido: en el telefono se ve solo la lista.
  const selectedIndex = ordenados.findIndex((r) => r.id === recursoId);
  const selectedRecurso: Recurso | null = ordenados[selectedIndex] ?? null;
  const abiertoId = selectedRecurso?.id ?? null;

  const base = `/${unidad.categoria}/unidad/${unidad.id}`;
  const enlace = (recurso: Recurso) => `${base}?recurso=${recurso.id}`;

  // Cuenta anonima para que la profesora sepa si el portal se usa. Va en un
  // efecto, no en el onClick, para que tambien cuente al llegar por un enlace
  // directo.
  useEffect(() => {
    registrarVista({ categoria: unidad.categoria, unidadId: unidad.id });
  }, [unidad.id, unidad.categoria]);

  useEffect(() => {
    if (!abiertoId) return;
    marcarAbierto(abiertoId);
    guardarUltimo(unidad.id, abiertoId);
    registrarVista({
      categoria: unidad.categoria,
      unidadId: unidad.id,
      recursoId: abiertoId,
    });
  }, [unidad.id, unidad.categoria, abiertoId]);

  /** Lo que de verdad le interesa a la profesora: que abrieron el contenido. */
  function registrarMaterial(accion: "documento" | "video") {
    if (!abiertoId) return;
    registrarVista({
      categoria: unidad.categoria,
      unidadId: unidad.id,
      recursoId: abiertoId,
      accion,
    });
  }

  // Donde iba la lista y si se entro al recurso desde ella.
  const scrollDeLista = useRef(0);
  const vinoDeLaLista = useRef(false);
  const abiertoAntes = useRef(abiertoId);

  // En el telefono la lista y el recurso son pantallas distintas: cada recurso
  // empieza arriba, y al volver la lista esta donde se dejo. En pantalla ancha
  // la lista sigue a la vista y solo se sube si el contenido quedo escondido.
  useLayoutEffect(() => {
    if (abiertoAntes.current === abiertoId) return;
    abiertoAntes.current = abiertoId;
    if (!abiertoId) {
      vinoDeLaLista.current = false;
      window.scrollTo(0, scrollDeLista.current);
    } else if (
      !window.matchMedia("(min-width: 768px)").matches ||
      (contenidoRef.current?.getBoundingClientRect().top ?? 0) < 0
    ) {
      window.scrollTo(0, 0);
    }
  }, [abiertoId]);

  /**
   * Cambia de recurso sin pedirle nada al servidor: ya estan todos aqui. Next
   * mantiene useSearchParams al dia con estas dos llamadas.
   *
   * Pasar de un recurso a otro reemplaza la entrada del historial en vez de
   * apilarla; si no, tras avanzar cinco recursos habria que tocar "atras"
   * cinco veces para regresar a la lista.
   */
  function abrir(e: React.MouseEvent, recurso: Recurso) {
    // Abrir en otra pestana sigue siendo cosa del navegador.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (abiertoId) {
      window.history.replaceState(null, "", enlace(recurso));
    } else {
      scrollDeLista.current = window.scrollY;
      vinoDeLaLista.current = true;
      window.history.pushState(null, "", enlace(recurso));
    }
  }

  function volverALista(e: React.MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (vinoDeLaLista.current) window.history.back();
    else window.history.replaceState(null, "", base);
  }

  // Recorrido secuencial, en el orden que se ve en la lista.
  const anterior = selectedIndex > 0 ? ordenados[selectedIndex - 1] : null;
  const siguiente =
    selectedRecurso && selectedIndex < ordenados.length - 1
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

  // Por donde empezar cuando no hay nada elegido: donde se quedo o el primero.
  const paraRetomar = ordenados.find((r) => r.id === ultimo) ?? null;
  const sugerido = paraRetomar ?? ordenados[0] ?? null;

  return (
    <div className="flex min-h-[calc(100vh-64px)] flex-col">
      {/* Breadcrumb */}
      <div className="border-b ghost-border bg-ds-surface-container-low px-6 py-3">
        <div className="mx-auto flex max-w-7xl items-center gap-2 text-sm">
          {/* En el telefono, dentro de un recurso, "atras" es la lista. */}
          {selectedRecurso && (
            <Link
              href={base}
              onClick={volverALista}
              className="flex min-h-8 min-w-0 items-center gap-1.5 font-semibold md:hidden"
              style={{ color: theme.linkColor }}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              <span className="truncate">{unidad.titulo}</span>
            </Link>
          )}
          <span
            className={cn(
              "min-w-0 items-center gap-2",
              selectedRecurso ? "hidden md:flex" : "flex"
            )}
          >
            <Link
              href={`/${unidad.categoria}`}
              className="flex min-h-8 shrink-0 items-center gap-1 hover:underline"
              style={{ color: theme.linkColor }}
            >
              <ArrowLeft className="h-4 w-4" />
              {c.label}
            </Link>
            <span className="text-ds-on-surface-variant">/</span>
            <span className="truncate font-medium text-ds-on-surface">
              {unidad.titulo}
            </span>
          </span>
        </div>
      </div>

      {/* Layout principal */}
      <div className="unidad-layout mx-auto w-full max-w-7xl flex-1">
        {/* Lista de recursos: columna en pantalla ancha, pantalla propia en el
            telefono. Antes iba apilada sobre el contenido, y con once recursos
            tocar uno no cambiaba nada a la vista: quedaba debajo del borde. */}
        <aside
          className={cn(
            "flex-1 overflow-y-auto bg-ds-surface-container-low ghost-border md:block md:border-r",
            selectedRecurso && "hidden"
          )}
        >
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
            {/* Con un solo tipo no hay nada que filtrar. */}
            {tipos.length > 1 && (
              <div
                className="-mx-4 mb-2 flex gap-1.5 overflow-x-auto px-4 pb-1 [scrollbar-width:none]"
                role="group"
                aria-label="Filtrar por tipo de material"
              >
                {[null, ...tipos].map((t) => {
                  const activo = filtro === t;
                  return (
                    <button
                      key={t ?? "todo"}
                      type="button"
                      onClick={() => setFiltro(t)}
                      aria-pressed={activo}
                      className={cn(
                        "min-h-10 shrink-0 rounded-full px-3 text-[13px] font-semibold transition-colors",
                        !activo &&
                          "bg-ds-surface-container-highest text-ds-on-surface-variant"
                      )}
                      style={
                        activo
                          ? {
                              backgroundColor: theme.accentLight,
                              color: theme.accentLightText,
                            }
                          : undefined
                      }
                    >
                      {t ? TIPOS_RECURSO[t].plural : "Todo"}
                    </button>
                  );
                })}
              </div>
            )}

            {ordenados.length === 0 && (
              <p className="py-8 text-center text-sm text-ds-on-surface-variant">
                Esta unidad todavía no tiene material.
              </p>
            )}

            <div className="space-y-1">
              {enLista.map((recurso, i) => {
                const tipo = tipoRecurso(recurso.tipo);
                const Icono = tipo.icono;
                const elegido = recurso.id === abiertoId;
                const empiezanReferencias =
                  !filtro &&
                  i > 0 &&
                  tipo.id === "referencia" &&
                  tipoRecurso(enLista[i - 1].tipo).id !== "referencia";

                return (
                  <Fragment key={recurso.id}>
                    {empiezanReferencias && (
                      <h3 className="px-3 pb-1 pt-5 font-headline text-sm font-semibold text-ds-on-surface-variant">
                        Referencias
                      </h3>
                    )}
                    <Link
                      href={enlace(recurso)}
                      prefetch={false}
                      onClick={(e) => abrir(e, recurso)}
                      aria-current={elegido ? "page" : undefined}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all"
                      style={
                        elegido
                          ? {
                              backgroundColor: theme.accentLight,
                              color: theme.accentLightText,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
                        style={
                          elegido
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
                        <Icono className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-sm font-medium">
                          {recurso.titulo}
                        </span>
                        <span className="block text-xs opacity-75">
                          {tipo.label}
                          {recurso.id === ultimo &&
                            !elegido &&
                            " · Aquí te quedaste"}
                        </span>
                      </span>
                      <MarcaNuevo
                        recursos={[recurso]}
                        accent={theme.accent}
                        onAccent={theme.accentText}
                      />
                      {vistos[recurso.id] && (
                        <Check
                          className="h-4 w-4 shrink-0"
                          strokeWidth={3}
                          style={elegido ? undefined : { color: theme.accent }}
                          aria-label="Abierto"
                        />
                      )}
                    </Link>
                  </Fragment>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Contenido principal - Video/Links */}
        <main
          ref={contenidoRef}
          className={cn(
            // Abajo cabe la barra fija del telefono.
            "min-w-0 p-6 pb-28 md:block md:p-8",
            !selectedRecurso && "hidden"
          )}
        >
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
              </div>

              {/* Videos: uno embebido, con carrusel si hay varios */}
              <VideoCarousel
                key={selectedRecurso.id}
                videos={videos}
                titulo={selectedRecurso.titulo}
                theme={theme}
                onReproducir={() => registrarMaterial("video")}
              />

              {/* Documentos, justo debajo de los videos. Dice "abrir" y no
                  "descargar" porque eso hace: lleva al visor de Drive. */}
              {archivos.length > 0 && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold text-ds-on-surface-variant">
                    {archivos.length > 1 ? "Documentos" : "Documento"}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {archivos.map((url, i) => (
                      <a
                        key={i}
                        href={url}
                        onClick={() => registrarMaterial("documento")}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors"
                        style={{
                          backgroundColor: theme.downloadBg,
                          color: theme.downloadText,
                        }}
                      >
                        <FileText className="mr-2 h-4 w-4" />
                        {archivos.length > 1
                          ? `Documento ${i + 1}`
                          : "Abrir documento"}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Descripción */}
              {selectedRecurso.descripcion && (
                <div className="rounded-xl bg-ds-surface-container-low p-5 prose-ds text-sm">
                  <ReactMarkdown
                    components={{
                      // La profesora tambien pega enlaces de Drive dentro del
                      // texto, y abrirlos cuenta igual que el boton.
                      a: ({ href, children }) => (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => registrarMaterial("documento")}
                        >
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {selectedRecurso.descripcion}
                  </ReactMarkdown>
                </div>
              )}

              {/* Paso al siguiente recurso en pantalla ancha; el telefono
                  tiene su barra fija. Se muestra el titulo del destino y no
                  solo una flecha, porque saber que viene despues es parte de
                  decidir si seguir ahora o dejarlo aqui. */}
              <nav className="hidden items-stretch justify-between gap-3 pt-6 md:flex">
                {anterior ? (
                  <Link
                    href={enlace(anterior)}
                    prefetch={false}
                    onClick={(e) => abrir(e, anterior)}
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
                  </Link>
                ) : (
                  // Hueco para que el boton de seguir no se vaya a la
                  // izquierda cuando este es el primer recurso.
                  <span aria-hidden />
                )}

                {siguiente ? (
                  <Link
                    href={enlace(siguiente)}
                    prefetch={false}
                    onClick={(e) => abrir(e, siguiente)}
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
                  </Link>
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
            // Solo en pantalla ancha. Antes se abria el primer recurso por su
            // cuenta, y eso lo contaba como visto aunque nadie lo eligiera.
            <div className="flex h-full min-h-80 items-center justify-center">
              <div className="max-w-md text-center">
                <FileText className="mx-auto mb-4 h-12 w-12 text-ds-on-surface-variant" />
                <h1 className="font-headline text-2xl font-bold text-ds-on-surface">
                  {unidad.titulo}
                </h1>
                {unidad.descripcion && (
                  <p className="mt-2 text-ds-on-surface-variant">
                    {unidad.descripcion}
                  </p>
                )}
                {sugerido ? (
                  <Link
                    href={enlace(sugerido)}
                    prefetch={false}
                    onClick={(e) => abrir(e, sugerido)}
                    className="mt-6 inline-flex min-h-11 max-w-full items-center gap-2 rounded-full px-5 text-sm font-bold"
                    style={{
                      backgroundColor: theme.accent,
                      color: theme.accentText,
                    }}
                  >
                    <span className="truncate">
                      {paraRetomar ? "Continuar: " : "Empezar: "}
                      {sugerido.titulo}
                    </span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </Link>
                ) : (
                  <p className="mt-6 text-ds-on-surface-variant">
                    Esta unidad todavía no tiene material.
                  </p>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Barra al alcance del pulgar, solo en el telefono. */}
      {selectedRecurso && (
        <div
          className="fixed inset-x-0 bottom-0 z-40 flex gap-2 bg-ds-surface-container-low px-3 pt-3 md:hidden"
          style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
        >
          <Link
            href={base}
            onClick={volverALista}
            className="flex min-h-12 items-center gap-2 rounded-2xl bg-ds-surface-container-highest px-4 text-sm font-bold text-ds-on-surface"
          >
            <List className="h-4 w-4" />
            Lista
          </Link>
          {siguiente ? (
            <Link
              href={enlace(siguiente)}
              prefetch={false}
              onClick={(e) => abrir(e, siguiente)}
              className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl px-4 text-sm font-bold"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
              }}
            >
              <span className="min-w-0">
                <span className="block text-xs font-medium">Siguiente</span>
                <span className="block truncate">{siguiente.titulo}</span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          ) : (
            <Link
              href={`/${unidad.categoria}`}
              className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-2xl px-4 text-sm font-bold"
              style={{
                backgroundColor: theme.accent,
                color: theme.accentText,
              }}
            >
              Ver las demás unidades
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
