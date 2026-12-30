import { CATEGORIAS_PUBLICAS, CATEGORIAS_ORDEN, esCategoria } from "@/lib/categorias";
import type { Categoria } from "@/lib/types/database";

/**
 * Las pantallas del panel. Cada una tiene su direccion para que el boton de
 * regresar del navegador haga lo que se espera y recargar no la saque de
 * donde estaba.
 */
export type Pantalla =
  | { id: "inicio" }
  | { id: "unidades"; categoria: Categoria }
  | { id: "unidad"; unidadId: string }
  /** Sin recursoId es material nuevo; sin unidadId todavia falta elegirla. */
  | { id: "material"; unidadId?: string; recursoId?: string }
  /** Los datos de la unidad. Sin unidadId es una unidad nueva. */
  | { id: "datos-unidad"; categoria: Categoria; unidadId?: string }
  | { id: "alumnos" };

export const CATEGORIA_INICIAL: Categoria =
  CATEGORIAS_PUBLICAS[0] ?? CATEGORIAS_ORDEN[0];

export function urlDePantalla(p: Pantalla): string {
  if (p.id === "inicio") return "/admin";
  const q = new URLSearchParams({ ver: p.id });
  if ("categoria" in p) q.set("categoria", p.categoria);
  if ("unidadId" in p && p.unidadId) q.set("unidad", p.unidadId);
  if ("recursoId" in p && p.recursoId) q.set("material", p.recursoId);
  return `/admin?${q}`;
}

export function pantallaDeUrl(busqueda: string): Pantalla {
  const q = new URLSearchParams(busqueda);
  const unidadId = q.get("unidad") ?? undefined;
  const c = q.get("categoria") ?? "";
  const categoria = esCategoria(c) ? c : CATEGORIA_INICIAL;
  switch (q.get("ver")) {
    case "unidades":
      return { id: "unidades", categoria };
    case "unidad":
      return unidadId ? { id: "unidad", unidadId } : { id: "inicio" };
    case "material":
      return {
        id: "material",
        unidadId,
        recursoId: q.get("material") ?? undefined,
      };
    case "datos-unidad":
      return { id: "datos-unidad", categoria, unidadId };
    case "alumnos":
      return { id: "alumnos" };
    default:
      return { id: "inicio" };
  }
}
