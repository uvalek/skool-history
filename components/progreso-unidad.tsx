"use client";

import { contarVistos } from "@/lib/progreso";
import { useVistos } from "@/lib/usar-progreso";

/**
 * Cuanto material de la unidad lleva abierto el alumno.
 *
 * El hueco se reserva aunque no haya nada: el servidor siempre pinta cero y el
 * valor real llega tras hidratar, asi que sin una altura fija la tarjeta daria
 * un salto. Con cero no se dibuja nada, para no llenar la primera visita de
 * barras vacias.
 */
export function ProgresoUnidad({ recursoIds }: { recursoIds: string[] }) {
  const vistos = useVistos();
  const total = recursoIds.length;
  const hechos = contarVistos(vistos, recursoIds);
  const completa = total > 0 && hechos === total;

  return (
    <div className="h-7">
      {hechos > 0 && (
        <div className="flex h-7 items-center gap-3">
          <div
            className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--p-pozo)]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={hechos}
            aria-label={`${hechos} de ${total} materiales abiertos`}
          >
            <div
              className="h-full rounded-full bg-[var(--p-barra)] transition-[width] duration-500"
              style={{ width: `${(hechos / total) * 100}%` }}
            />
          </div>
          <span className="shrink-0 text-base font-bold">
            {completa ? (
              <span className="text-[var(--p-bien)]">Completa</span>
            ) : (
              `${hechos} de ${total}`
            )}
          </span>
        </div>
      )}
    </div>
  );
}
