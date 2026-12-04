import { notFound } from "next/navigation";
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
  // ?recurso=<id> abre ese recurso en vez del primero. Lo usa el buscador, y
  // de paso hace que un recurso suelto se pueda compartir con un enlace.
  searchParams: Promise<{ recurso?: string }>;
}) {
  const { categoria, id } = await params;
  const { recurso } = await searchParams;
  if (!esCategoriaPublica(categoria)) notFound();

  const supabase = await createClient();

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
      <UnidadDetail
        unidad={unidad}
        recursos={recursos || []}
        recursoInicial={recurso ?? null}
      />
    </>
  );
}
