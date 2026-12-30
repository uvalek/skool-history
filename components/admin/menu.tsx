"use client";

import { ExternalLink, LogOut } from "lucide-react";
import { Objeto, type NombreObjeto } from "@/components/admin/piezas";
import { BotonTema } from "@/components/admin/tema-panel";
import { CATEGORIA_INICIAL, type Pantalla } from "@/lib/pantallas";
import { cn } from "@/lib/utils";

type Entrada = "inicio" | "subir" | "unidades" | "alumnos";

const ENTRADAS: {
  id: Entrada;
  texto: string;
  corto: string;
  objeto: NombreObjeto;
  destino: Pantalla;
}[] = [
  { id: "inicio", texto: "Inicio", corto: "Inicio", objeto: "casa", destino: { id: "inicio" } },
  { id: "subir", texto: "Subir material", corto: "Subir", objeto: "libros", destino: { id: "material" } },
  { id: "unidades", texto: "Mis unidades", corto: "Unidades", objeto: "templo", destino: { id: "unidades", categoria: CATEGORIA_INICIAL } },
  { id: "alumnos", texto: "Mis alumnos", corto: "Alumnos", objeto: "grafica", destino: { id: "alumnos" } },
];

function entradaDe(p: Pantalla): Entrada {
  if (p.id === "inicio" || p.id === "alumnos") return p.id;
  return p.id === "material" && !p.recursoId ? "subir" : "unidades";
}

interface MenuProps {
  pantalla: Pantalla;
  onIr: (p: Pantalla) => void;
  onSalir: () => void;
}

const claseSecundaria =
  "flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-left font-semibold transition-colors hover:bg-[var(--p-carta2)]";

/** Lo que no es del dia a dia. En el telefono va al final del inicio. */
export function MasOpciones({ onSalir }: { onSalir: () => void }) {
  return (
    <>
      <a href="/" target="_blank" className={claseSecundaria}>
        <ExternalLink className="h-5 w-5 shrink-0" aria-hidden />
        Ver mi portal
      </a>
      <BotonTema className={claseSecundaria} />
      <button type="button" onClick={onSalir} className={claseSecundaria}>
        <LogOut className="h-5 w-5 shrink-0" aria-hidden />
        Salir
      </button>
    </>
  );
}

export function Menu({ pantalla, onIr, onSalir }: MenuProps) {
  const activa = entradaDe(pantalla);

  return (
    <>
      {/* Computadora: siempre a la vista, con su nombre escrito */}
      <aside className="p-vidrio fixed inset-y-4 left-4 z-30 hidden w-64 flex-col overflow-hidden rounded-[32px] lg:flex">
        {/* El emperador, al pie y detras de todo. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/imagenroma.png"
          alt=""
          className="pointer-events-none absolute inset-x-0 bottom-24 h-72 w-full select-none object-cover object-top opacity-45 [@media(max-height:800px)]:hidden"
          style={{
            maskImage: "linear-gradient(to bottom, #000 40%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, #000 40%, transparent 100%)",
            filter:
              "grayscale(1) sepia(1) hue-rotate(215deg) saturate(2.8) brightness(0.95)",
          }}
        />
        <p className="relative px-6 pb-4 pt-6 text-2xl font-extrabold tracking-tight">
          Elizaveta
        </p>
        <nav
          aria-label="Principal"
          className="relative min-h-0 flex-1 space-y-2 overflow-y-auto px-3"
        >
          {ENTRADAS.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => onIr(e.destino)}
              aria-current={activa === e.id ? "page" : undefined}
              className={cn(
                "flex min-h-16 w-full items-center gap-3.5 rounded-[22px] px-3.5 text-left text-xl font-bold transition-colors",
                activa === e.id ? "p-lila" : "hover:bg-[var(--p-carta2)]"
              )}
            >
              <Objeto nombre={e.objeto} className="h-10 w-10" />
              {e.texto}
            </button>
          ))}
        </nav>
        <div className="relative px-3 pb-4 pt-3">
          <MasOpciones onSalir={onSalir} />
        </div>
      </aside>

      {/* Telefono: las mismas cuatro, al alcance del pulgar */}
      <nav
        aria-label="Principal"
        className="p-vidrio fixed inset-x-3 z-30 grid grid-cols-4 gap-1 rounded-[26px] p-1.5 lg:hidden"
        style={{ bottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        {ENTRADAS.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => onIr(e.destino)}
            aria-current={activa === e.id ? "page" : undefined}
            className={cn(
              "flex min-h-16 flex-col items-center justify-center rounded-[20px] text-base font-bold leading-tight",
              activa === e.id && "p-lila"
            )}
          >
            <Objeto nombre={e.objeto} className="h-8 w-8" />
            {e.corto}
          </button>
        ))}
      </nav>
    </>
  );
}
