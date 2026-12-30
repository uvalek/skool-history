"use client";

import { useMemo, useState } from "react";
import { fechaCompleta, ultimosDias } from "@/lib/fechas";
import { cn } from "@/lib/utils";

const OPCIONES = [
  { dias: 7, texto: "7 días" },
  { dias: 30, texto: "30 días" },
];

const alMediodia = (dia: string) => new Date(`${dia}T12:00:00Z`);

/**
 * Paginas vistas por dia. Una sola serie, un solo color. A 7 dias cada barra
 * lleva su numero; a 30 no cabrian, y el dato sale al pasar por encima.
 */
export function GraficaVisitas({
  porDia,
}: {
  porDia: { dia: string; n: number }[];
}) {
  const [rango, setRango] = useState(7);
  const [senalado, setSenalado] = useState<string | null>(null);

  const datos = useMemo(() => {
    const conteos = new Map(porDia.map((d) => [d.dia, d.n]));
    return ultimosDias(rango).map((dia) => ({ dia, n: conteos.get(dia) ?? 0 }));
  }, [porDia, rango]);

  const maximo = Math.max(1, ...datos.map((d) => d.n));
  const total = datos.reduce((s, d) => s + d.n, 0);
  const hoy = datos[datos.length - 1].dia;
  const actual = datos.find((d) => d.dia === senalado);
  const semana = rango === 7;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">Visitas por día</h2>
        <div className="flex gap-1 rounded-2xl bg-[var(--p-pozo)] p-1">
          {OPCIONES.map((o) => (
            <button
              key={o.dias}
              type="button"
              aria-pressed={rango === o.dias}
              onClick={() => setRango(o.dias)}
              className={cn(
                "min-h-11 rounded-xl px-4 text-base font-bold",
                rango === o.dias && "bg-[var(--p-acento)] text-white"
              )}
            >
              {o.texto}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 min-h-7 text-[var(--p-suave)]" aria-hidden>
        {actual
          ? `${fechaCompleta(`${actual.dia}T12:00:00Z`)}: ${actual.n}`
          : `${total} en total`}
      </p>

      <div
        className="mt-4 flex h-44 items-stretch gap-[2px] border-b-2 border-[var(--p-linea)] sm:gap-1"
        onMouseLeave={() => setSenalado(null)}
        aria-hidden
      >
        {datos.map(({ dia, n }) => (
          <div
            key={`${rango}-${dia}`}
            className="flex flex-1 flex-col items-center justify-end"
            onMouseEnter={() => setSenalado(dia)}
            onClick={() => setSenalado(dia)}
          >
            {semana && n > 0 && <span className="font-bold">{n}</span>}
            <div
              className={cn(
                "p-barra w-full rounded-t-lg bg-[var(--p-barra)]",
                semana && "max-w-12",
                senalado && senalado !== dia && "opacity-50"
              )}
              style={{ height: n === 0 ? 0 : `${Math.max(4, (n / maximo) * 82)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex text-base text-[var(--p-suave)]" aria-hidden>
        {semana ? (
          datos.map(({ dia }) => (
            <span
              key={dia}
              className={cn(
                "flex-1 text-center",
                dia === hoy && "font-extrabold text-[var(--p-tinta)]"
              )}
            >
              {dia === hoy
                ? "hoy"
                : alMediodia(dia).toLocaleDateString("es-MX", {
                    weekday: "short",
                    timeZone: "UTC",
                  })}
            </span>
          ))
        ) : (
          <>
            <span className="flex-1">Hace 30 días</span>
            <span className="font-extrabold text-[var(--p-tinta)]">hoy</span>
          </>
        )}
      </div>

      {/* Los mismos numeros, para lector de pantalla */}
      <ul className="sr-only">
        {datos.map(({ dia, n }) => (
          <li key={dia}>
            {fechaCompleta(`${dia}T12:00:00Z`)}: {n} visitas
          </li>
        ))}
      </ul>
    </div>
  );
}
