"use client";

import { useEffect, useRef } from "react";
import { Boton, Objeto, type NombreObjeto } from "@/components/basicos";
import { cn } from "@/lib/utils";

/** Titulo de pagina con su objeto y, a la derecha, lo que se puede hacer. */
export function Encabezado({
  objeto,
  titulo,
  detalle,
  children,
}: {
  objeto: NombreObjeto;
  titulo: string;
  detalle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-wrap items-center gap-x-5 gap-y-4">
      <Objeto nombre={objeto} className="h-16 w-16 sm:h-20 sm:w-20" />
      <div className="min-w-0 flex-1 basis-64">
        <h1 className="text-3xl font-extrabold sm:text-4xl">{titulo}</h1>
        {detalle && <p className="mt-1 text-[var(--p-suave)]">{detalle}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}

export interface Pregunta {
  titulo: string;
  texto: string;
  /** Lo que hace el boton, dicho completo: "Si, eliminar". */
  aceptar: string;
  cancelar?: string;
  peligro?: boolean;
  alAceptar: () => void;
}

/**
 * Sustituye al confirm() del navegador, que es chico, sale arriba y dice
 * "Aceptar" sin aclarar que. Es un <dialog> nativo, asi que Escape y el foco
 * funcionan solos.
 */
export function Confirmar({
  pregunta,
  onCerrar,
}: {
  pregunta: Pregunta | null;
  onCerrar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (pregunta && !d.open) d.showModal();
    if (!pregunta && d.open) d.close();
  }, [pregunta]);

  return (
    <dialog
      ref={ref}
      className="p-dialogo"
      onClose={onCerrar}
      aria-labelledby="pregunta-titulo"
    >
      {pregunta && (
        <>
          <h2 id="pregunta-titulo" className="text-2xl font-extrabold">
            {pregunta.titulo}
          </h2>
          <p className="mt-3 text-[var(--p-suave)]">{pregunta.texto}</p>
          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <Boton tipo="suave" onClick={onCerrar} autoFocus>
              {pregunta.cancelar ?? "No, regresar"}
            </Boton>
            <Boton
              tipo={pregunta.peligro ? "peligro" : "principal"}
              onClick={() => {
                pregunta.alAceptar();
                onCerrar();
              }}
            >
              {pregunta.aceptar}
            </Boton>
          </div>
        </>
      )}
    </dialog>
  );
}

export interface Aviso {
  texto: string;
  error?: boolean;
  accion?: { texto: string; alTocar: () => void };
}

/** Confirma que algo paso. Dura mas de lo comun para que alcance a leerse. */
export function AvisoFlotante({
  aviso,
  onCerrar,
}: {
  aviso: Aviso | null;
  onCerrar: () => void;
}) {
  useEffect(() => {
    // Los errores no se van solos: hay que haberlos leido.
    if (!aviso || aviso.error) return;
    const t = setTimeout(onCerrar, aviso.accion ? 12000 : 7000);
    return () => clearTimeout(t);
  }, [aviso, onCerrar]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4"
    >
      {aviso && (
        <div
          className={cn(
            "p-entra pointer-events-auto flex max-w-2xl flex-wrap items-center gap-x-4 gap-y-2 rounded-3xl px-6 py-4 text-lg font-bold shadow-2xl",
            aviso.error ? "bg-[#8f1730] text-white" : "bg-[#211a35] text-white"
          )}
        >
          {!aviso.error && <Objeto nombre="fiesta" className="h-9 w-9" />}
          <span className="min-w-0 flex-1">{aviso.texto}</span>
          {aviso.accion && (
            <button
              type="button"
              onClick={() => {
                aviso.accion?.alTocar();
                onCerrar();
              }}
              className="min-h-11 rounded-xl bg-white px-4 text-[#211a35]"
            >
              {aviso.accion.texto}
            </button>
          )}
          <button
            type="button"
            onClick={onCerrar}
            className="min-h-11 rounded-xl px-3 underline underline-offset-4"
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
