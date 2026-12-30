import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { HeroSection } from "@/components/hero-section";
import { UnidadCard } from "@/components/unidad-card";
import {
  BuscadorCategoria,
  type RecursoBuscable,
} from "@/components/buscador-categoria";
import { LoNuevo, type RecursoReciente } from "@/components/lo-nuevo";
import { createClient } from "@/lib/supabase/server";
import { CATEGORIAS, esCategoriaPublica } from "@/lib/categorias";
import { tipoRecurso } from "@/lib/tipos-recurso";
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
      <HeroSection
        title={config.heroTitulo}
        subtitle={config.heroSubtitulo}
        categoria={categoria}
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-6 md:py-12">
        {publicadas.length > 0 ? (
          <BuscadorCategoria
            categoria={categoria}
            accent={config.accent}
            etiqueta={config.label}
            unidades={publicadas.map((u) => ({
              id: u.id,
              titulo: u.titulo,
              descripcion: u.descripcion,
            }))}
            recursos={recursosBuscables}
          >
            <LoNuevo categoria={categoria} recientes={recientes.slice(0, 4)} />
            <h2 className="mb-4 font-headline text-xl font-bold text-ds-on-surface">
              Unidades
            </h2>
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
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
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg text-ds-on-surface-variant">
              Aún no hay unidades disponibles. ¡Vuelve pronto!
            </p>
          </div>
        )}
      </main>
    </>
  );
}
