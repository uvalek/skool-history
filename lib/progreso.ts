"use client";

/**
 * Progreso del alumno, guardado en su propio navegador.
 *
 * No hay cuentas: el portal es de acceso libre y pedir registro para ver un
 * PDF seria mas friccion de la que vale. Asi que lo que el alumno marca vive
 * en localStorage, en su dispositivo, y nunca viaja a Supabase. Nadie queda
 * identificado y la profesora no puede ver quien vio que.
 *
 * El costo: es por dispositivo y por navegador. Telefono y computadora llevan
 * cuentas distintas, y borrar los datos del sitio lo borra. Para marcar
 * lecciones vistas es un costo aceptable; para calificaciones no lo seria.
 */

export const CLAVE_VISTOS = "progreso-vistos";
export const CLAVE_ULTIMO = "progreso-ultimo";
export const CLAVE_DESDE = "progreso-desde";

/** id de recurso -> fecha ISO en que se marco. */
export type Vistos = Record<string, string>;
/** id de unidad -> id del ultimo recurso abierto en ella. */
type Ultimos = Record<string, string>;

const EVENTO = "progreso-cambio";

/* --------------------------------------------------------------------
   Lectura con cache.

   useSyncExternalStore vuelve a pedir la instantanea en cada render y entra
   en bucle infinito si recibe un objeto nuevo cada vez. Por eso se guarda el
   texto crudo y solo se reconstruye el objeto cuando ese texto cambia: dos
   lecturas seguidas sin cambios devuelven exactamente la misma referencia.
   -------------------------------------------------------------------- */
const VACIO: Vistos = {};
let crudoEnCache: string | null = null;
let valorEnCache: Vistos = VACIO;

function leerCrudo(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    // Navegacion privada o almacenamiento bloqueado.
    return null;
  }
}

function escribir(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento el progreso dura lo que la pestaña. Preferible a
    // que el boton no haga nada.
  }
  window.dispatchEvent(new Event(EVENTO));
}

export function leerVistos(): Vistos {
  const crudo = leerCrudo(CLAVE_VISTOS);
  if (crudo !== crudoEnCache) {
    crudoEnCache = crudo;
    try {
      valorEnCache = crudo ? (JSON.parse(crudo) as Vistos) : VACIO;
    } catch {
      valorEnCache = VACIO;
    }
  }
  return valorEnCache;
}

/** En el servidor no hay progreso; siempre la misma referencia. */
export function vistosEnServidor(): Vistos {
  return VACIO;
}

export function suscribir(alCambiar: () => void): () => void {
  // El evento propio cubre esta pestaña; "storage" cubre las demas, para que
  // marcar algo en una se refleje en la otra.
  window.addEventListener(EVENTO, alCambiar);
  window.addEventListener("storage", alCambiar);
  return () => {
    window.removeEventListener(EVENTO, alCambiar);
    window.removeEventListener("storage", alCambiar);
  };
}

/**
 * Anota que el alumno abrio un recurso. Antes habia que tocar "Marcar como
 * visto"; ahora basta con entrar, que es lo que la profesora quiere saber y lo
 * que quita la marca de "Nuevo".
 */
export function marcarAbierto(recursoId: string) {
  const actuales = leerVistos();
  if (actuales[recursoId]) return;
  escribir(CLAVE_VISTOS, { ...actuales, [recursoId]: new Date().toISOString() });
}

/** Cuantos de esos recursos estan vistos. Ignora ids que ya no existen. */
export function contarVistos(vistos: Vistos, recursoIds: string[]): number {
  return recursoIds.reduce((n, id) => (vistos[id] ? n + 1 : n), 0);
}

/* ------------------------- Retomar la lectura ------------------------- */

function leerUltimos(): Ultimos {
  const crudo = leerCrudo(CLAVE_ULTIMO);
  if (!crudo) return {};
  try {
    return JSON.parse(crudo) as Ultimos;
  } catch {
    return {};
  }
}

export function guardarUltimo(unidadId: string, recursoId: string) {
  escribir(CLAVE_ULTIMO, { ...leerUltimos(), [unidadId]: recursoId });
}

export function leerUltimo(unidadId: string): string | null {
  return leerUltimos()[unidadId] ?? null;
}

/* ----------------------------- Lo nuevo ------------------------------- */

/** Dias en que algo recien subido se anuncia tambien a quien llega por
    primera vez. */
const DIAS_NUEVO = 14;

let desdeEnCache: string | null = null;

/**
 * Cuando entro este navegador por primera vez.
 *
 * Sin esta fecha, a un alumno que llega hoy los sesenta recursos le saldrian
 * como "Nuevo" y la marca no diria nada. Con ella, quien ya venia ve todo lo
 * que se subio desde entonces y no ha abierto, aunque tarde un mes en volver.
 */
export function primeraVisita(): string {
  if (desdeEnCache) return desdeEnCache;
  desdeEnCache = leerCrudo(CLAVE_DESDE);
  if (!desdeEnCache) {
    desdeEnCache = new Date().toISOString();
    try {
      localStorage.setItem(CLAVE_DESDE, desdeEnCache);
    } catch {
      // Sin almacenamiento cuenta como primera visita cada vez.
    }
  }
  return desdeEnCache;
}

/** Si un recurso merece la marca de "Nuevo" para este alumno. */
export function esNuevo(
  recurso: { id: string; created_at: string },
  vistos: Vistos,
  desde: string | null
): boolean {
  // Nulo solo durante la hidratacion: el servidor no sabe quien entra.
  if (!desde || vistos[recurso.id]) return false;
  const subido = new Date(recurso.created_at).getTime();
  return (
    subido > new Date(desde).getTime() ||
    Date.now() - subido < DIAS_NUEVO * 86_400_000
  );
}
