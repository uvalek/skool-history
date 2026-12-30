import { notFound, redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { UnidadDetail } from "@/components/unidad-detail";
import { createClient } from "@/lib/supabase/server";
import { esCategoriaPublica } from "@/lib/categorias";
import type { Unidad, Recurso } from "@/lib/types/database";

export default async function UnidadPage({
  params,
  searchParams,
}: {
  params: Promise<{ categoria: string; id: string }>;
  searchParams: Promise<{ recurso?: string }>;
}) {
  const { categoria, id } = await params;
  if (!esCategoriaPublica(categoria)) notFound();

  const supabase = await createClient();

  // Un enlace guardado puede apuntar a la unidad donde el material estaba
  // antes: las referencias se mudaron dentro de la suya. Se busca donde vive
  // ahora en vez de mostrar una unidad que ya no lo tiene.
  const { recurso } = await searchParams;
  if (recurso) {
    const { data: actual } = await supabase
      .from("recursos")
      .select("unidad_id")
      .eq("id", recurso)
      .eq("categoria", categoria)
      .maybeSingle<{ unidad_id: string | null }>();
    if (actual?.unidad_id && actual.unidad_id !== id) {
      redirect(`/${categoria}/unidad/${actual.unidad_id}?recurso=${recurso}`);
    }
  }

  const { data: unidad } = await supabase
    .from("unidades")
    .select("*")
    .eq("id", id)
    .eq("categoria", categoria)
    .single<Unidad>();

  if (!unidad) notFound();

  const { data: recursos } = await supabase
    .from("recursos")
    .select("*")
    .eq("unidad_id", id)
    .order("orden", { ascending: true })
    .returns<Recurso[]>();

  return (
    <>
      <Navbar />
      <UnidadDetail unidad={unidad} recursos={recursos || []} />
    </>
  );
}
