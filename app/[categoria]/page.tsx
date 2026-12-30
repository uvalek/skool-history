import { notFound } from "next/navigation";
import { Objeto } from "@/components/basicos";
import { Navbar } from "@/components/navbar";
import { UnidadCard } from "@/components/unidad-card";
import {
  BuscadorCategoria,
  type RecursoBuscable,
} from "@/components/buscador-categoria";
import { LoNuevo, type RecursoReciente } from "@/components/lo-nuevo";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIAS, esCategoriaPublica } from "@/lib/categorias";
import { tipoRecurso } from "@/lib/tipos-recurso";
import { cn } from "@/lib/utils";
import type { Unidad } from "@/lib/types/database";

// Sin prerenderizado: la profesora publica unidades desde el panel y los
// alumnos deben verlas al instante, sin esperar a un nuevo despliegue.
export const dynamic = "force-dynamic";

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  if (!esCategoriaPublica(categoria)) notFound();

  const config = CATEGORIAS[categoria];
  const supabase = await createClient();

  const { data: unidades } = await supabase
    .from("unidades")
    .select("*")
    .eq("categoria", categoria)
    .order("orden", { ascending: true })
    .returns<Unidad[]>();

  // Los ids de cada unidad, en una sola consulta. Antes solo se contaban,
  // pero la barra de progreso necesita saber cuales son para cruzarlos con lo
  // que el alumno lleva visto en su navegador.
  //
  // Van en dos cuentas distintas a proposito: la insignia dice cuanto material
  // hay en total, y la barra mide solo lo que hay que estudiar. Si las
  // referencias entraran en la barra, una unidad con veinte entradas de
  // bibliografia se veria casi vacia de avance para siempre.
  const unidadIds = (unidades || []).map((u) => u.id);
  const idsQueCuentanPorUnidad: Record<string, string[]> = {};
  const totalPorUnidad: Record<string, number> = {};
  // Lo minimo para que el buscador trabaje en el navegador: titulo y tipo.
  // Las descripciones se quedan en el servidor, que son markdown largo.
  const recursosBuscables: RecursoBuscable[] = [];
  const recientes: RecursoReciente[] = [];

  if (unidadIds.length > 0) {
    const titulosDeUnidad = new Map(
      (unidades || []).map((u) => [u.id, u.titulo])
    );

    const { data: filas } = await supabase
      .from("recursos")
      .select("id, unidad_id, tipo, titulo, created_at")
      .in("unidad_id", unidadIds)
      .order("orden", { ascending: true });

    for (const fila of filas || []) {
      totalPorUnidad[fila.unidad_id] = (totalPorUnidad[fila.unidad_id] || 0) + 1;
      if (tipoRecurso(fila.tipo).cuenta) {
        (idsQueCuentanPorUnidad[fila.unidad_id] ||= []).push(fila.id);
      }
      recursosBuscables.push({
        id: fila.id,
        titulo: fila.titulo,
        tipo: fila.tipo,
        unidadId: fila.unidad_id,
        unidadTitulo: titulosDeUnidad.get(fila.unidad_id) || "",
      });
      recientes.push({
        id: fila.id,
        titulo: fila.titulo,
        tipo: fila.tipo,
        created_at: fila.created_at,
        unidadId: fila.unidad_id,
        unidadTitulo: titulosDeUnidad.get(fila.unidad_id) || "",
      });
    }
    recientes.sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  // Una unidad sin material seria una tarjeta que no lleva a nada. Aparece sola
  // en cuanto la profesora le agregue lo primero.
  const publicadas = (unidades || []).filter((u) => totalPorUnidad[u.id] > 0);

  return (
    <>
      <Navbar />
      <main className="p-entra mx-auto w-full max-w-7xl flex-1 px-3 pb-12 pt-4 sm:px-4">
        {/* Bajo en el telefono: lo nuevo tiene que asomar sin deslizar. */}
        <header
          className={cn(
            "relative mb-4 flex min-h-40 flex-col justify-end overflow-hidden rounded-[30px] p-6 pr-32 sm:min-h-56 sm:p-8 sm:pr-72",
            config.color
          )}
        >
          <Objeto
            nombre="templo"
            className="absolute -right-2 bottom-3 h-32 w-32 sm:bottom-6 sm:right-8 sm:h-44 sm:w-44"
          />
          <h1 className="text-3xl font-extrabold leading-[1.08] sm:text-5xl">
            {config.heroTitulo}
          </h1>
          <p className="mt-2 text-lg font-semibold leading-snug max-sm:hidden">
            {config.heroSubtitulo}
          </p>
        </header>
        {publicadas.length > 0 ? (
          <BuscadorCategoria
            categoria={categoria}
            etiqueta={config.label}
            unidades={publicadas.map((u) => ({
              id: u.id,
              titulo: u.titulo,
              descripcion: u.descripcion,
            }))}
            recursos={recursosBuscables}
          >
            <LoNuevo categoria={categoria} recientes={recientes.slice(0, 4)} />
            <h2 className="mb-4 px-1 text-3xl font-extrabold">
              Unidades
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {publicadas.map((unidad) => (
                <UnidadCard
                  key={unidad.id}
                  unidad={unidad}
                  recursoIds={idsQueCuentanPorUnidad[unidad.id] || []}
                  recursos={recientes.filter((r) => r.unidadId === unidad.id)}
                  recursoCount={totalPorUnidad[unidad.id] || 0}
                />
              ))}
            </div>
          </BuscadorCategoria>
        ) : (
          <div className="p-vidrio rounded-[30px] px-6 py-14 text-center">
            <Objeto nombre="carpeta" className="mx-auto h-28 w-28" />
            <p className="mt-4 text-2xl font-extrabold">
              Todavía no hay unidades
            </p>
            <p className="mt-1 text-[var(--p-suave)]">
              Aquí aparecerán cuando la maestra suba material.
            </p>
          </div>
        )}
      </main>
    </>
  );
}
