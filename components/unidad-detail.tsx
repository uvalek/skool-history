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
import { ArrowLeft, ArrowRight, ExternalLink, List } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { VideoCarousel } from "@/components/video-carousel";
import { UltimaActualizacion } from "@/components/ultima-actualizacion";
import { Abierto } from "@/components/abierto";
import { Objeto, claseBoton } from "@/components/basicos";
import { MarcaNuevo } from "@/components/marca-nuevo";
import { Portada } from "@/components/portada";
import { EtiquetaTipo, IconoTipo } from "@/components/tipo-material";
import { guardarUltimo, marcarAbierto } from "@/lib/progreso";
import { registrarVista } from "@/lib/vistas";
import { useUltimo, useVistos } from "@/lib/usar-progreso";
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
  // solo se sube si el contenido quedo escondido.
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

  // Las URLs pueden traer huecos vacios de los formularios del panel.
  const videos = selectedRecurso?.urls_video.filter(Boolean) ?? [];
  const archivos = selectedRecurso?.urls_recurso.filter(Boolean) ?? [];

  // Por donde empezar cuando no hay nada elegido: donde se quedo o el primero.
  const paraRetomar = ordenados.find((r) => r.id === ultimo) ?? null;
  const sugerido = paraRetomar ?? ordenados[0] ?? null;

  const seguirCon = siguiente
    ? {
        href: enlace(siguiente),
        prefetch: false,
        onClick: (e: React.MouseEvent) => abrir(e, siguiente),
      }
    : { href: `/${unidad.categoria}` };

  const lista = (
    <>
      <h2 className="text-2xl font-extrabold">Material</h2>
      {/* Con un solo tipo no hay nada que filtrar. */}
      {tipos.length > 1 && (
        <div
          className="-mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
          role="group"
          aria-label="Filtrar por tipo de material"
        >
          {[null, ...tipos].map((t) => (
            <button
              key={t ?? "todo"}
              type="button"
              onClick={() => setFiltro(t)}
              aria-pressed={filtro === t}
              className={cn(
                "min-h-11 shrink-0 rounded-2xl px-4 text-base font-bold",
                filtro === t
                  ? "bg-[var(--p-acento)] text-white"
                  : "bg-[var(--p-pozo)]"
              )}
            >
              {t ? TIPOS_RECURSO[t].plural : "Todo"}
            </button>
          ))}
        </div>
      )}

      {ordenados.length === 0 && (
        <p className="py-8 text-center text-[var(--p-suave)]">
          Esta unidad todavía no tiene material.
        </p>
      )}

      <div
        className={cn(
          "mt-4 grid gap-3",
          // Sin nada abierto la lista ocupa toda la pagina.
          !selectedRecurso && "lg:grid-cols-2"
        )}
      >
        {enLista.map((recurso, i) => {
          const tipo = tipoRecurso(recurso.tipo);
          const elegido = recurso.id === abiertoId;
          const empiezanReferencias =
            !filtro &&
            i > 0 &&
            tipo.id === "referencia" &&
            tipoRecurso(enLista[i - 1].tipo).id !== "referencia";

          return (
            <Fragment key={recurso.id}>
              {empiezanReferencias && (
                <h3 className="col-span-full pt-4 text-2xl font-extrabold">
                  Referencias
                </h3>
              )}
              <Link
                href={enlace(recurso)}
                prefetch={false}
                onClick={(e) => abrir(e, recurso)}
                aria-current={elegido ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[22px] p-2.5 pr-3.5",
                  elegido ? "p-lila" : "p-carta p-toca !rounded-[22px]"
                )}
              >
                <IconoTipo
                  tipo={recurso.tipo}
                  className={cn(selectedRecurso && "h-12 w-12")}
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-3 font-bold leading-snug [overflow-wrap:anywhere]">
                    {recurso.titulo}
                  </span>
                  <span
                    className={cn(
                      "block text-base",
                      !elegido && "text-[var(--p-suave)]"
                    )}
                  >
                    {tipo.label}
                    {recurso.id === ultimo && !elegido && ". Aquí te quedaste"}
                  </span>
                </span>
                <MarcaNuevo recursos={[recurso]} />
                {vistos[recurso.id] && <Abierto />}
              </Link>
            </Fragment>
          );
        })}
      </div>
    </>
  );

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-3 pb-12 pt-4 sm:px-4">
      {/* En el telefono, dentro de un material, regresar es ir a la lista. En
          pantalla ancha la lista ya esta a un lado. */}
      <Link
        href={selectedRecurso ? base : `/${unidad.categoria}`}
        onClick={selectedRecurso ? volverALista : undefined}
        className={claseBoton("suave", "mb-4 min-h-12 max-w-full px-5")}
      >
        <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden />
        <span className="truncate">
          {selectedRecurso ? unidad.titulo : "Todas las unidades"}
        </span>
      </Link>

      {!selectedRecurso ? (
        <div className="p-entra">
          <header className="p-vidrio mb-4 grid grid-cols-[6rem_1fr] items-start gap-x-4 rounded-[30px] p-5 sm:grid-cols-[12rem_1fr] sm:items-center sm:gap-x-6 sm:p-6">
            <Portada
              unidad={unidad}
              className="h-24 w-full rounded-[22px] sm:row-span-2 sm:h-40"
            />
            <div className="min-w-0">
              <h1 className="text-2xl font-extrabold [overflow-wrap:anywhere] sm:text-4xl">
                {unidad.titulo}
              </h1>
              {unidad.descripcion && (
                <p className="mt-1">{unidad.descripcion}</p>
              )}
              <UltimaActualizacion
                creado={unidad.created_at}
                actualizado={unidad.updated_at}
                genero="f"
                className="mt-1 block"
              />
            </div>
            {sugerido && (
              <Link
                href={enlace(sugerido)}
                prefetch={false}
                onClick={(e) => abrir(e, sugerido)}
                className={claseBoton(
                  "principal",
                  "mt-4 max-w-full justify-self-start max-sm:col-span-2 max-sm:w-full"
                )}
              >
                <span className="truncate">
                  {paraRetomar ? "Continuar: " : "Empezar: "}
                  {sugerido.titulo}
                </span>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
              </Link>
            )}
          </header>
          <section className="p-vidrio rounded-[30px] p-5 sm:p-6">
            {lista}
          </section>
        </div>
      ) : (
        <div className="grid items-start gap-4 md:grid-cols-[20rem_1fr] lg:grid-cols-[25rem_1fr]">
          {/* Se queda a la vista con su propio deslizamiento: con veinte
              materiales, cambiar de uno a otro obligaba a subir. */}
          <aside className="p-vidrio sticky top-24 hidden max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-[30px] p-5 md:block">
            {lista}
          </aside>

          <main
            ref={contenidoRef}
            key={selectedRecurso.id}
            // Abajo cabe la barra fija del telefono.
            className="p-entra min-w-0 space-y-4 max-md:pb-24"
          >
            <header className="p-vidrio rounded-[30px] p-5 sm:p-6">
              <EtiquetaTipo tipo={selectedRecurso.tipo} />
              <h1 className="mt-3 text-3xl font-extrabold [overflow-wrap:anywhere] sm:text-4xl">
                {selectedRecurso.titulo}
              </h1>
              <UltimaActualizacion
                creado={selectedRecurso.created_at}
                actualizado={selectedRecurso.updated_at}
                className="mt-1 block"
              />
            </header>

            <VideoCarousel
              videos={videos}
              titulo={selectedRecurso.titulo}
              onReproducir={() => registrarMaterial("video")}
            />

            {/* Es lo que hay que abrir, asi que es lo mas grande. Dice "abrir"
                y no "descargar" porque eso hace: lleva al visor de Drive. */}
            {archivos.length > 0 && (
              <div
                className={cn("grid gap-4", archivos.length > 1 && "grid-cols-2")}
              >
                {archivos.map((url, i) => (
                  <a
                    key={i}
                    href={url}
                    onClick={() => registrarMaterial("documento")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "p-cielo flex items-center gap-3 rounded-[26px] p-4 transition-transform hover:-translate-y-0.5 active:scale-[0.985] sm:gap-4 sm:pr-5",
                      archivos.length > 1 && "max-sm:flex-col max-sm:items-start"
                    )}
                  >
                    <Objeto
                      nombre="documento"
                      className={
                        archivos.length > 1
                          ? "h-12 w-12 sm:h-16 sm:w-16"
                          : "h-20 w-20"
                      }
                    />
                    <span
                      className={cn(
                        "min-w-0 flex-1 font-extrabold leading-tight sm:text-2xl",
                        archivos.length > 1 ? "text-lg" : "text-xl"
                      )}
                    >
                      {archivos.length > 1
                        ? `Documento ${i + 1}`
                        : "Abrir documento"}
                    </span>
                    <ExternalLink
                      className={cn(
                        "h-6 w-6 shrink-0",
                        archivos.length > 1 && "max-sm:hidden"
                      )}
                      aria-hidden
                    />
                  </a>
                ))}
              </div>
            )}

            {selectedRecurso.descripcion && (
              <div className="p-vidrio prose-ds rounded-[30px] p-5 sm:p-6">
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

            {/* Paso al siguiente en pantalla ancha; el telefono tiene su barra
                fija. Se muestra el titulo del destino y no solo una flecha,
                porque saber que viene es parte de decidir si seguir. */}
            <nav
              aria-label="Anterior y siguiente"
              className="hidden gap-4 md:grid md:grid-cols-2"
            >
              {anterior ? (
                <Link
                  href={enlace(anterior)}
                  prefetch={false}
                  onClick={(e) => abrir(e, anterior)}
                  className="p-vidrio p-toca flex min-w-0 items-center gap-3 rounded-[24px] p-4"
                >
                  <ArrowLeft className="h-6 w-6 shrink-0" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-base text-[var(--p-suave)]">
                      Anterior
                    </span>
                    <span className="block truncate font-bold">
                      {anterior.titulo}
                    </span>
                  </span>
                </Link>
              ) : (
                // Hueco para que el de seguir se quede a la derecha.
                <span aria-hidden />
              )}
              <Link
                {...seguirCon}
                className="flex min-w-0 items-center justify-end gap-3 rounded-[24px] bg-[var(--p-acento)] p-4 text-right text-white transition-all hover:brightness-110"
              >
                <span className="min-w-0">
                  {/* No dice "terminaste": llegar al final de la lista no es
                      haberla estudiado. */}
                  <span className="block text-base">
                    {siguiente ? "Siguiente" : "Fin de la unidad"}
                  </span>
                  <span className="block truncate font-bold">
                    {siguiente ? siguiente.titulo : "Ver las demás unidades"}
                  </span>
                </span>
                <ArrowRight className="h-6 w-6 shrink-0" aria-hidden />
              </Link>
            </nav>
          </main>
        </div>
      )}

      {/* Barra al alcance del pulgar, solo en el telefono. */}
      {selectedRecurso && (
        <div
          className="p-vidrio fixed inset-x-3 z-30 flex gap-2 rounded-[26px] p-2 md:hidden"
          style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        >
          <Link
            href={base}
            onClick={volverALista}
            className="flex min-h-14 items-center gap-2 rounded-[20px] bg-[var(--p-carta2)] px-4 font-bold"
          >
            <List className="h-5 w-5" aria-hidden />
            Lista
          </Link>
          <Link
            {...seguirCon}
            className="flex min-h-14 min-w-0 flex-1 items-center justify-between gap-2 rounded-[20px] bg-[var(--p-acento)] px-4 text-white"
          >
            <span className="min-w-0 leading-tight">
              {siguiente && <span className="block text-base">Siguiente</span>}
              <span className="block truncate font-bold">
                {siguiente ? siguiente.titulo : "Ver las demás unidades"}
              </span>
            </span>
            <ArrowRight className="h-5 w-5 shrink-0" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  );
}
