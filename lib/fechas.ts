/**
 * Formato de fechas compartido entre el sitio publico y el panel.
 *
 * Antes vivia dentro de lib/admin-stats.ts, pero las tarjetas publicas tambien
 * necesitan decir cuando se actualizo una unidad y no tienen por que arrastrar
 * el calculo de estadisticas del panel.
 */

const rtf = new Intl.RelativeTimeFormat("es", { numeric: "auto" });

export function diasDesde(fecha: string): number {
  const ms = Date.now() - new Date(fecha).getTime();
  return Math.floor(ms / 86_400_000);
}

/** "hoy", "hace 3 dias", "hace 2 meses" */
export function tiempoRelativo(fecha: string): string {
  const dias = diasDesde(fecha);
  if (dias < 1) return "hoy";
  if (dias < 30) return rtf.format(-dias, "day");
  if (dias < 365) return rtf.format(-Math.floor(dias / 30), "month");
  return rtf.format(-Math.floor(dias / 365), "year");
}

/**
 * Zona de la profesora y sus alumnos.
 *
 * Sin fijarla, la fecha sale en la zona de quien renderiza: el servidor de
 * Vercel corre en UTC y el navegador en la local, asi que un cambio hecho de
 * noche en Mexico aparecia con un dia de mas en produccion y se corregia solo
 * al hidratar.
 */
const ZONA = "America/Mexico_City";

/** "12 de agosto de 2026", para el tooltip de la leyenda. */
export function fechaCompleta(fecha: string): string {
  return new Date(fecha).toLocaleDateString("es-MX", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: ZONA,
  });
}

/**
 * "ayer", "hace 3 dias" y, pasada una semana, "26 de noviembre".
 *
 * Para lo recien subido "el mes pasado" no dice nada: el alumno quiere ubicar
 * el dia. El anio solo aparece si no es el actual.
 */
export function fechaDeSubida(fecha: string): string {
  if (diasDesde(fecha) < 7) return tiempoRelativo(fecha);
  const anio = (f: Date) =>
    f.toLocaleDateString("es-MX", { year: "numeric", timeZone: ZONA });
  const f = new Date(fecha);
  return f.toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: anio(f) === anio(new Date()) ? undefined : "numeric",
    timeZone: ZONA,
  });
}

/** Valor del atributo dateTime: Postgres devuelve un espacio donde ISO pide T. */
export function fechaISO(fecha: string): string {
  return new Date(fecha).toISOString();
}

/**
 * Los ultimos n dias en la zona de Mexico, como "AAAA-MM-DD".
 *
 * El panel agrupa las visitas por dia en esa zona, y para dibujar la barra de
 * cada dia hace falta tambien la de los dias en que nadie entro: sin ellos la
 * grafica se comprime y un portal abandonado tres semanas se ve igual de
 * activo que uno diario.
 */
export function ultimosDias(n: number): string[] {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(
    new Date()
  );
  const [anio, mes, dia] = hoy.split("-").map(Number);
  // Anclado al mediodia UTC: asi ningun cambio de horario corre el dia.
  const base = Date.UTC(anio, mes - 1, dia, 12);

  return Array.from({ length: n }, (_, i) =>
    new Date(base - (n - 1 - i) * 86_400_000).toISOString().slice(0, 10)
  );
}
