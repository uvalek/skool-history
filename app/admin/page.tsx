"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Menu, Plus } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  AdminSidebar,
  type Seccion,
} from "@/components/admin/admin-sidebar";
import { RadialBackground } from "@/components/admin/radial-background";
import { SECTION_COLORS } from "@/lib/section-colors";
import { CATEGORIAS_ORDEN } from "@/lib/categorias";
import { TIPO_POR_DEFECTO } from "@/lib/tipos-recurso";
import { DashboardView } from "@/components/admin/dashboard-view";
import { DIAS_DE_USO } from "@/components/admin/uso-view";
import { RecursoListItem } from "@/components/admin/recurso-list-item";
import {
  RecursoForm,
  type RecursoFormValues,
} from "@/components/admin/recurso-form";
import {
  UnidadForm,
  type UnidadFormValues,
} from "@/components/admin/unidad-form";
import { UnidadGalleryCard } from "@/components/admin/unidad-gallery-card";
import { UnidadListItem } from "@/components/admin/unidad-list-item";
import {
  ViewToggle,
  VISTA_STORAGE_KEY,
  type VistaUnidades,
} from "@/components/admin/view-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  calcularEstadisticas,
  contarRecursosPorUnidad,
  etiquetaCategoria,
} from "@/lib/admin-stats";
import type {
  Categoria,
  Recurso,
  ResumenDeUso,
  Unidad,
  UnidadInsert,
} from "@/lib/types/database";

const UNIDAD_FORM_VACIO: UnidadFormValues = {
  titulo: "",
  descripcion: "",
  categoria: "secundaria",
  color: "purple",
  imagenUrl: null,
};

const RECURSO_FORM_VACIO: RecursoFormValues = {
  titulo: "",
  descripcion: "",
  tipo: TIPO_POR_DEFECTO,
  urlsVideo: [""],
  urlsRecurso: [""],
};

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // --- Datos ---
  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [uso, setUso] = useState<ResumenDeUso | null>(null);
  const [loading, setLoading] = useState(true);

  // --- Navegacion ---
  const [seccion, setSeccion] = useState<Seccion>("dashboard");
  const [unidadActivaId, setUnidadActivaId] = useState<string | null>(null);
  const [sidebarAbierta, setSidebarAbierta] = useState(false);
  const [vista, setVista] = useState<VistaUnidades>("galeria");

  // --- Formularios ---
  const [showUnidadForm, setShowUnidadForm] = useState(false);
  const [editingUnidadId, setEditingUnidadId] = useState<string | null>(null);
  const [unidadForm, setUnidadForm] =
    useState<UnidadFormValues>(UNIDAD_FORM_VACIO);

  const [showRecursoForm, setShowRecursoForm] = useState(false);
  const [editingRecursoId, setEditingRecursoId] = useState<string | null>(null);
  const [recursoForm, setRecursoForm] =
    useState<RecursoFormValues>(RECURSO_FORM_VACIO);

  // --- Carga inicial ---
  const fetchTodo = useCallback(async () => {
    const [{ data: u }, { data: r }, { data: v, error: errorUso }] =
      await Promise.all([
        supabase
          .from("unidades")
          .select("*")
          .order("orden", { ascending: true }),
        supabase
          .from("recursos")
          .select("*")
          .order("orden", { ascending: true }),
        supabase.rpc("resumen_de_uso", { dias: DIAS_DE_USO }),
      ]);
    setUnidades((u as Unidad[]) || []);
    setRecursos((r as Recurso[]) || []);
    // El resumen es lo unico opcional del panel: si la funcion no existe
    // todavia, o la lectura falla, el resto del panel tiene que seguir
    // funcionando igual, asi que se queda en nulo y la seccion no aparece.
    setUso(errorUso ? null : ((v as ResumenDeUso | null) ?? null));
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchTodo();
  }, [fetchTodo]);

  // La preferencia de vista se lee tras el montaje para no romper la hidratacion.
  useEffect(() => {
    const guardada = localStorage.getItem(VISTA_STORAGE_KEY);
    if (guardada === "galeria" || guardada === "lista") setVista(guardada);
  }, []);

  function cambiarVista(v: VistaUnidades) {
    setVista(v);
    localStorage.setItem(VISTA_STORAGE_KEY, v);
  }

  // --- Datos derivados ---
  const stats = useMemo(
    () => calcularEstadisticas(unidades, recursos),
    [unidades, recursos]
  );

  const conteos = useMemo(
    () => contarRecursosPorUnidad(recursos),
    [recursos]
  );

  // Derivada del estado, no copiada: asi refleja las ediciones y desaparece
  // sola si la unidad se elimina.
  const unidadActiva = useMemo(
    () => unidades.find((u) => u.id === unidadActivaId) ?? null,
    [unidades, unidadActivaId]
  );

  // En el dashboard no hay categoria activa; se usa la primera como base para
  // los formularios que igual no se muestran ahi.
  const categoriaActiva: Categoria =
    seccion === "dashboard" ? CATEGORIAS_ORDEN[0] : seccion;

  // El orden visible sale del campo 'orden', no de la posicion en el arreglo:
  // al arrastrar solo se actualiza ese campo, asi que sin ordenar aqui la
  // tarjeta volveria a su sitio original.
  const unidadesFiltradas = useMemo(
    () =>
      unidades
        .filter((u) => u.categoria === categoriaActiva)
        .sort((a, b) => a.orden - b.orden),
    [unidades, categoriaActiva]
  );

  const recursosDeUnidad = useMemo(
    () =>
      unidadActiva
        ? recursos
            .filter((r) => r.unidad_id === unidadActiva.id)
            .sort((a, b) => a.orden - b.orden)
        : [],
    [recursos, unidadActiva]
  );

  // --- Navegacion ---
  function irASeccion(s: Seccion) {
    setSeccion(s);
    setUnidadActivaId(null);
    setSidebarAbierta(false);
    resetUnidadForm();
    resetRecursoForm();
  }

  function abrirUnidad(unidad: Unidad) {
    setUnidadActivaId(unidad.id);
    setSeccion(unidad.categoria);
    resetRecursoForm();
  }

  function volverAUnidades() {
    setUnidadActivaId(null);
    resetRecursoForm();
  }

  /** Desde el formulario de edicion: entra al contenido de esa unidad. */
  function irARecursosDesdeFormulario() {
    const unidad = unidades.find((u) => u.id === editingUnidadId);
    if (!unidad) return;

    const sinGuardar =
      unidad.titulo !== unidadForm.titulo ||
      unidad.descripcion !== unidadForm.descripcion ||
      unidad.categoria !== unidadForm.categoria ||
      (unidad.color || "purple") !== unidadForm.color ||
      unidad.imagen_url !== unidadForm.imagenUrl;

    if (
      sinGuardar &&
      !confirm(
        "Tienes cambios sin guardar en esta unidad. Si continuas se descartaran."
      )
    )
      return;

    resetUnidadForm();
    abrirUnidad(unidad);
  }

  /** Desde el dashboard: abre la unidad del recurso con su formulario listo. */
  function abrirRecursoParaEditar(recurso: Recurso) {
    const unidad = unidades.find((u) => u.id === recurso.unidad_id);
    if (!unidad) return;
    setUnidadActivaId(unidad.id);
    setSeccion(unidad.categoria);
    startEditRecurso(recurso);
  }

  // --- CRUD Unidad ---
  function resetUnidadForm() {
    setUnidadForm(UNIDAD_FORM_VACIO);
    setEditingUnidadId(null);
    setShowUnidadForm(false);
  }

  function nuevaUnidad() {
    setUnidadForm({ ...UNIDAD_FORM_VACIO, categoria: categoriaActiva });
    setEditingUnidadId(null);
    setShowUnidadForm(true);
  }

  function startEditUnidad(unidad: Unidad) {
    setUnidadForm({
      titulo: unidad.titulo,
      descripcion: unidad.descripcion,
      categoria: unidad.categoria,
      color: unidad.color || "purple",
      imagenUrl: unidad.imagen_url,
    });
    setEditingUnidadId(unidad.id);
    setShowUnidadForm(true);
  }

  async function handleUnidadSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (editingUnidadId) {
      const original = unidades.find((u) => u.id === editingUnidadId);
      // 'orden' se conserva salvo que la unidad cambie de categoria: en ese
      // caso su posicion antigua no significa nada en el destino y chocaria
      // con la de otra unidad, asi que va al final.
      const cambioCategoria =
        original && original.categoria !== unidadForm.categoria;

      await supabase
        .from("unidades")
        .update({
          titulo: unidadForm.titulo,
          descripcion: unidadForm.descripcion,
          categoria: unidadForm.categoria,
          color: unidadForm.color,
          imagen_url: unidadForm.imagenUrl,
          ...(cambioCategoria
            ? {
                orden: unidades.filter(
                  (u) => u.categoria === unidadForm.categoria
                ).length,
              }
            : {}),
        })
        .eq("id", editingUnidadId);
    } else {
      // Mapeo explicito: el formulario usa camelCase y las columnas snake_case.
      const payload: UnidadInsert = {
        titulo: unidadForm.titulo,
        descripcion: unidadForm.descripcion,
        categoria: unidadForm.categoria,
        color: unidadForm.color,
        imagen_url: unidadForm.imagenUrl,
        orden: unidades.filter((u) => u.categoria === unidadForm.categoria)
          .length,
      };
      await supabase.from("unidades").insert(payload);
    }

    resetUnidadForm();
    fetchTodo();
  }

  async function handleDeleteUnidad(id: string) {
    if (
      !confirm(
        "Eliminar esta unidad? Se borrara todo el material que tiene dentro."
      )
    )
      return;
    await supabase.from("unidades").delete().eq("id", id);
    fetchTodo();
  }

  async function handleUnidadDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = unidadesFiltradas.findIndex((u) => u.id === active.id);
    const newIndex = unidadesFiltradas.findIndex((u) => u.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordenadas = arrayMove(unidadesFiltradas, oldIndex, newIndex);
    // 'orden' es un indice dentro de cada categoria; las paginas publicas
    // filtran por categoria antes de ordenar, asi que no hace falta un
    // indice global.
    const nuevoOrden = new Map(reordenadas.map((u, i) => [u.id, i]));

    setUnidades((prev) =>
      prev.map((u) =>
        nuevoOrden.has(u.id) ? { ...u, orden: nuevoOrden.get(u.id)! } : u
      )
    );

    await Promise.all(
      reordenadas.map((u, i) =>
        supabase.from("unidades").update({ orden: i }).eq("id", u.id)
      )
    );
  }

  // --- CRUD Recurso ---
  function resetRecursoForm() {
    setRecursoForm(RECURSO_FORM_VACIO);
    setEditingRecursoId(null);
    setShowRecursoForm(false);
  }

  function startEditRecurso(recurso: Recurso) {
    setRecursoForm({
      titulo: recurso.titulo,
      descripcion: recurso.descripcion || "",
      tipo: recurso.tipo || TIPO_POR_DEFECTO,
      urlsVideo: recurso.urls_video.length ? recurso.urls_video : [""],
      urlsRecurso: recurso.urls_recurso.length ? recurso.urls_recurso : [""],
    });
    setEditingRecursoId(recurso.id);
    setShowRecursoForm(true);
  }

  async function handleRecursoSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!unidadActiva) return;

    if (editingRecursoId) {
      await supabase
        .from("recursos")
        .update({
          titulo: recursoForm.titulo,
          descripcion: recursoForm.descripcion,
          tipo: recursoForm.tipo,
          urls_video: recursoForm.urlsVideo.filter(Boolean),
          urls_recurso: recursoForm.urlsRecurso.filter(Boolean),
        })
        .eq("id", editingRecursoId);
    } else {
      await supabase.from("recursos").insert({
        titulo: recursoForm.titulo,
        descripcion: recursoForm.descripcion,
        categoria: unidadActiva.categoria,
        tipo: recursoForm.tipo,
        urls_video: recursoForm.urlsVideo.filter(Boolean),
        urls_recurso: recursoForm.urlsRecurso.filter(Boolean),
        unidad_id: unidadActiva.id,
        orden: recursosDeUnidad.length,
      });
    }

    resetRecursoForm();
    fetchTodo();
  }

  async function handleDeleteRecurso(id: string) {
    if (!confirm("Eliminar este material?")) return;
    await supabase.from("recursos").delete().eq("id", id);
    fetchTodo();
  }

  async function handleRecursoDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = recursosDeUnidad.findIndex((r) => r.id === active.id);
    const newIndex = recursosDeUnidad.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordenados = arrayMove(recursosDeUnidad, oldIndex, newIndex);
    const nuevoOrden = new Map(reordenados.map((r, i) => [r.id, i]));

    setRecursos((prev) =>
      prev.map((r) =>
        nuevoOrden.has(r.id) ? { ...r, orden: nuevoOrden.get(r.id)! } : r
      )
    );

    await Promise.all(
      reordenados.map((r, i) =>
        supabase.from("recursos").update({ orden: i }).eq("id", r.id)
      )
    );
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  // --- Render ---
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ds-surface">
        <p className="text-ds-on-surface-variant">Cargando...</p>
      </div>
    );
  }

  const tituloEncabezado = unidadActiva
    ? unidadActiva.titulo
    : seccion === "dashboard"
      ? "Panel de Administracion"
      : etiquetaCategoria[categoriaActiva];

  return (
    // Sin fondo propio: el degradado de RadialBackground queda visible detras.
    <div className="min-h-screen">
      <RadialBackground seccion={seccion} />

      <AdminSidebar
        seccion={seccion}
        onSeccionChange={irASeccion}
        conteos={stats.unidades.porId}
        onLogout={handleLogout}
        abierta={sidebarAbierta}
        onCerrar={() => setSidebarAbierta(false)}
      />

      <div className="md:pl-[260px]">
        {/* Encabezado */}
        <header className="sticky top-0 z-30 glass-card border-b ghost-border">
          <div className="flex h-16 items-center gap-3 px-6">
            <button
              onClick={() => setSidebarAbierta(true)}
              className="text-ds-on-surface-variant md:hidden"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            {unidadActiva && (
              <Button
                variant="ghost"
                size="icon"
                onClick={volverAUnidades}
                className="text-ds-on-surface-variant"
                aria-label="Volver a unidades"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
            )}
            <h1 className="truncate font-headline text-lg font-bold text-ds-on-surface">
              {tituloEncabezado}
            </h1>
            <ThemeToggle className="ml-auto" />
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-8">
          {/* ========= DASHBOARD ========= */}
          {seccion === "dashboard" && !unidadActiva && (
            <DashboardView
              stats={stats}
              unidades={unidades}
              recursos={recursos}
              uso={uso}
              onAbrirUnidad={abrirUnidad}
              onEditarRecurso={abrirRecursoParaEditar}
            />
          )}

          {/* ========= UNIDADES DE UNA CATEGORIA ========= */}
          {seccion !== "dashboard" && !unidadActiva && (
            <>
              <div className="mb-8 flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-headline text-2xl font-bold text-ds-on-surface">
                    {etiquetaCategoria[categoriaActiva]}
                  </h2>
                  <p className="mt-1 text-sm text-ds-on-surface-variant">
                    {unidadesFiltradas.length} unidad(es) · arrastra para
                    reordenar
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <ViewToggle vista={vista} onChange={cambiarVista} />
                  {!showUnidadForm && (
                    <Button
                      onClick={nuevaUnidad}
                      style={{
                        backgroundColor: SECTION_COLORS[categoriaActiva].accent,
                        color: SECTION_COLORS[categoriaActiva].onAccent,
                      }}
                      className="rounded-full transition-all hover:brightness-110"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Nueva Unidad
                    </Button>
                  )}
                </div>
              </div>

              {showUnidadForm && (
                <UnidadForm
                  values={unidadForm}
                  onChange={setUnidadForm}
                  onSubmit={handleUnidadSubmit}
                  onCancel={resetUnidadForm}
                  editando={editingUnidadId !== null}
                  // Solo al editar: una unidad que aun no existe no tiene
                  // recursos a los que entrar.
                  onEditarRecursos={
                    editingUnidadId ? irARecursosDesdeFormulario : undefined
                  }
                  recursoCount={
                    editingUnidadId ? conteos[editingUnidadId] || 0 : 0
                  }
                />
              )}

              {unidadesFiltradas.length > 0 ? (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleUnidadDragEnd}
                >
                  <SortableContext
                    items={unidadesFiltradas.map((u) => u.id)}
                    strategy={
                      vista === "galeria"
                        ? rectSortingStrategy
                        : verticalListSortingStrategy
                    }
                  >
                    {vista === "galeria" ? (
                      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {unidadesFiltradas.map((unidad) => (
                          <UnidadGalleryCard
                            key={unidad.id}
                            unidad={unidad}
                            recursoCount={conteos[unidad.id] || 0}
                            onOpen={() => abrirUnidad(unidad)}
                            onEdit={() => startEditUnidad(unidad)}
                            onDelete={() => handleDeleteUnidad(unidad.id)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {unidadesFiltradas.map((unidad) => (
                          <UnidadListItem
                            key={unidad.id}
                            unidad={unidad}
                            recursoCount={conteos[unidad.id] || 0}
                            onOpen={() => abrirUnidad(unidad)}
                            onEdit={() => startEditUnidad(unidad)}
                            onDelete={() => handleDeleteUnidad(unidad.id)}
                          />
                        ))}
                      </div>
                    )}
                  </SortableContext>
                </DndContext>
              ) : (
                !showUnidadForm && (
                  <div className="rounded-xl bg-ds-surface-container-low py-16 text-center">
                    <p className="text-sm text-ds-on-surface-variant">
                      No hay unidades en esta categoria. Crea la primera.
                    </p>
                  </div>
                )
              )}
            </>
          )}

          {/* ========= RECURSOS DE UNA UNIDAD ========= */}
          {unidadActiva && (
            <>
              <div className="mb-2">
                <p className="text-sm text-ds-on-surface-variant">
                  {etiquetaCategoria[unidadActiva.categoria]}
                  {unidadActiva.descripcion && ` · ${unidadActiva.descripcion}`}
                </p>
              </div>

              <div className="mb-8 flex items-center justify-between gap-3">
                <h2 className="font-headline text-xl font-bold text-ds-on-surface">
                  Material de la unidad
                </h2>
                {!showRecursoForm && (
                  <Button
                    onClick={() => setShowRecursoForm(true)}
                    style={{
                      backgroundColor:
                        SECTION_COLORS[unidadActiva.categoria].accent,
                      color: SECTION_COLORS[unidadActiva.categoria].onAccent,
                    }}
                    className="rounded-full transition-all hover:brightness-110"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Nuevo Material
                  </Button>
                )}
              </div>

              {showRecursoForm && (
                <RecursoForm
                  values={recursoForm}
                  onChange={setRecursoForm}
                  onSubmit={handleRecursoSubmit}
                  onCancel={resetRecursoForm}
                  editando={editingRecursoId !== null}
                />
              )}

              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleRecursoDragEnd}
              >
                <SortableContext
                  items={recursosDeUnidad.map((r) => r.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-3">
                    {recursosDeUnidad.map((recurso, index) => (
                      <RecursoListItem
                        key={recurso.id}
                        recurso={recurso}
                        index={index}
                        onEdit={() => startEditRecurso(recurso)}
                        onDelete={() => handleDeleteRecurso(recurso.id)}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>

              {recursosDeUnidad.length === 0 && !showRecursoForm && (
                <p className="py-12 text-center text-ds-on-surface-variant">
                  Esta unidad aun no tiene material. Agrega el primero.
                </p>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
