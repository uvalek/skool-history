/**
 * Comparacion de texto para buscar en espanol.
 *
 * Quita los acentos y la diferencia entre mayusculas y minusculas, porque un
 * alumno escribe "informacion" o "revolucion industrial" sin tildes y espera
 * encontrar "La era de la información". Hacer que la busqueda sea literal
 * seria tecnicamente correcto y practicamente inutil.
 */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * Coincide si el texto contiene todas las palabras de la consulta, en
 * cualquier orden. "tarea mapa" encuentra "Mapa de la tarea 3"; exigir la
 * frase exacta obligaria al alumno a recordar el titulo tal cual, que es
 * justo lo que no recuerda cuando busca.
 */
export function coincide(texto: string, palabras: string[]): boolean {
  const base = normalizar(texto);
  return palabras.every((p) => base.includes(p));
}

/** Parte la consulta en palabras ya normalizadas. */
export function palabrasDe(consulta: string): string[] {
  return normalizar(consulta).split(/\s+/).filter(Boolean);
}

/**
 * Ordena poniendo delante lo que contiene la consulta tal cual se escribio.
 *
 * Hace falta porque las palabras se buscan por separado: "tarea 6" tambien
 * encuentra "Tarea 4.1 (23 de octubre 2026)", donde el 6 vive dentro del ano.
 * Esa coincidencia no es un error — alguien puede estar buscando por fecha —
 * pero el acierto exacto no deberia quedar sepultado debajo de ella.
 *
 * El orden de JavaScript es estable, asi que lo que empata conserva el orden
 * en que venia, que es el que les dio la profesora.
 */
export function ordenarPorRelevancia<T>(
  items: T[],
  consulta: string,
  texto: (item: T) => string
): T[] {
  const frase = normalizar(consulta);

  const puntuar = (valor: string) => {
    const base = normalizar(valor);
    if (base.startsWith(frase)) return 0;
    if (base.includes(frase)) return 1;
    return 2;
  };

  return [...items].sort((a, b) => puntuar(texto(a)) - puntuar(texto(b)));
}
