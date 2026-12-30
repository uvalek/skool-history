"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Alumnos, DIAS_DE_USO } from "@/components/admin/alumnos";
import {
  FormMaterial,
  type ValoresMaterial,
} from "@/components/admin/form-material";
import { FormUnidad, type ValoresUnidad } from "@/components/admin/form-unidad";
import { Inicio } from "@/components/admin/inicio";
import { Menu } from "@/components/admin/menu";
import {
  AvisoFlotante,
  Confirmar,
  Encabezado,
  type Aviso,
  type Pregunta,
} from "@/components/admin/piezas";
import { Boton, Objeto } from "@/components/basicos";
import { Regresar, UnidadVista } from "@/components/admin/unidad-vista";
import { Unidades } from "@/components/admin/unidades";
import { CATEGORIAS } from "@/lib/categorias";
import {
  CATEGORIA_INICIAL,
  pantallaDeUrl,
  urlDePantalla,
  type Pantalla,
} from "@/lib/pantallas";
import { createClient } from "@/lib/supabase/client";
import type {
  Categoria,
  Recurso,
  ResumenDeUso,
  Unidad,
} from "@/lib/types/database";

/** El lugar al final de una lista, aunque queden huecos en la numeracion. */
const alFinal = (items: { orden: number }[]) =>
  items.reduce((m, i) => Math.max(m, i.orden), -1) + 1;

const NO_SE_GUARDO =
  "No se guardó. Revise su internet e inténtelo de nuevo; lo que escribió sigue aquí.";

export default function AdminPage() {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();

  const [unidades, setUnidades] = useState<Unidad[]>([]);
  const [recursos, setRecursos] = useState<Recurso[]>([]);
  const [uso, setUso] = useState<ResumenDeUso | null>(null);
  const [carga, setCarga] = useState<"cargando" | "lista" | "fallo">("cargando");

  const [pantalla, setPantalla] = useState<Pantalla>({ id: "inicio" });
  const [pregunta, setPregunta] = useState<Pregunta | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const cerrarAviso = useCallback(() => setAviso(null), []);
  const cerrarPregunta = useCallback(() => setPregunta(null), []);

  // Hay algo escrito sin guardar. En una referencia porque solo se consulta al
  // salir de la pantalla: no tiene que volver a pintar nada.
  const sinGuardar = useRef(false);
  const tocar = useCallback(() => {
    sinGuardar.current = true;
  }, []);
  const limpiar = useCallback(() => {
    sinGuardar.current = false;
  }, []);

  // --- Datos ---
  const cargar = useCallback(async () => {
    const [u, r, v] = await Promise.all([
      supabase.from("unidades").select("*").order("orden"),
      supabase.from("recursos").select("*").order("orden"),
      supabase.rpc("resumen_de_uso", { dias: DIAS_DE_USO }),
    ]);
    if (u.error || r.error) {
      // Con datos ya en pantalla se quedan esos: mejor algo viejo que nada.
      setCarga((c) => (c === "lista" ? c : "fallo"));
      return;
    }
    setUnidades(u.data as Unidad[]);
    setRecursos(r.data as Recurso[]);
    // Lo unico opcional: sin el, lo de los alumnos no aparece y ya.
    setUso(v.error ? null : ((v.data as ResumenDeUso | null) ?? null));
    setCarga("lista");
  }, [supabase]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // --- Navegacion ---
  const mostrar = useCallback((p: Pantalla) => {
    sinGuardar.current = false;
    setPantalla(p);
    window.scrollTo(0, 0);
  }, []);

  const siNoSePierde = useCallback((seguir: () => void) => {
    if (!sinGuardar.current) return seguir();
    setPregunta({
      titulo: "Tiene cambios sin guardar",
      texto: "Si sale ahora, se pierde lo que cambió en esta página.",
      cancelar: "Seguir aquí",
      aceptar: "Salir sin guardar",
      peligro: true,
      alAceptar: seguir,
    });
  }, []);

  const ir = useCallback(
    (p: Pantalla) =>
      siNoSePierde(() => {
        window.history.pushState(null, "", urlDePantalla(p));
        mostrar(p);
      }),
    [mostrar, siNoSePierde]
  );

  /** Tras guardar o eliminar: el formulario no se queda en el historial. */
  function terminarEn(p: Pantalla) {
    window.history.replaceState(null, "", urlDePantalla(p));
    mostrar(p);
  }

  const pantallaRef = useRef(pantalla);
  useEffect(() => {
    pantallaRef.current = pantalla;
  }, [pantalla]);

  useEffect(() => {
    setPantalla(pantallaDeUrl(window.location.search));

    function alRegresar() {
      const destino = pantallaDeUrl(window.location.search);
      if (!sinGuardar.current) return mostrar(destino);
      // El navegador ya cambio la direccion: se repone la de esta pantalla
      // mientras ella decide.
      window.history.pushState(null, "", urlDePantalla(pantallaRef.current));
      siNoSePierde(() => {
        window.history.replaceState(null, "", urlDePantalla(destino));
        mostrar(destino);
      });
    }
    function alCerrar(e: BeforeUnloadEvent) {
      if (sinGuardar.current) e.preventDefault();
    }
    window.addEventListener("popstate", alRegresar);
    window.addEventListener("beforeunload", alCerrar);
    return () => {
      window.removeEventListener("popstate", alRegresar);
      window.removeEventListener("beforeunload", alCerrar);
    };
  }, [mostrar, siNoSePierde]);

  // --- Guardar ---
  // Todas las escrituras piden la fila de vuelta: con la sesion vencida la
  // base no da error, solo cambia cero filas, y se veria como guardado.

  async function guardarMaterial(v: ValoresMaterial, actual?: Recurso) {
    const datos = {
      titulo: v.titulo,
      descripcion: v.descripcion,
      tipo: v.tipo,
      urls_video: v.urls_video,
      urls_recurso: v.urls_recurso,
    };
    const unidad = unidades.find((u) => u.id === v.unidadId);
    if (!actual && !unidad) return;

    const { data, error } = actual
      ? await supabase
          .from("recursos")
          .update(datos)
          .eq("id", actual.id)
          .select("id")
      : await supabase
          .from("recursos")
          .insert({
            ...datos,
            categoria: unidad!.categoria,
            unidad_id: unidad!.id,
            orden: alFinal(recursos.filter((r) => r.unidad_id === unidad!.id)),
          })
          .select("id");

    if (error || !data?.length) {
      setAviso({ texto: NO_SE_GUARDO, error: true });
      return;
    }

    await cargar();
    terminarEn(
      unidad ? { id: "unidad", unidadId: unidad.id } : { id: "inicio" }
    );
    const publica = unidad && CATEGORIAS[unidad.categoria].visible;
    setAviso({
      texto: actual
        ? "Cambios guardados"
        : publica
          ? "Listo, sus alumnos ya lo pueden ver"
          : "Guardado. Los alumnos todavía no ven este grupo",
      accion: publica
        ? {
            texto: "Ver cómo quedó",
            alTocar: () =>
              window.open(
                `/${unidad.categoria}/unidad/${unidad.id}?recurso=${data[0].id}`,
                "_blank"
              ),
          }
        : undefined,
    });
  }

  async function guardarUnidad(v: ValoresUnidad, actual?: Unidad) {
    // Al cambiar de grupo su lugar anterior no significa nada: va al final.
    const orden =
      actual && actual.categoria === v.categoria
        ? {}
        : {
            orden: alFinal(unidades.filter((u) => u.categoria === v.categoria)),
          };
    const { data, error } = actual
      ? await supabase
          .from("unidades")
          .update({ ...v, ...orden })
          .eq("id", actual.id)
          .select("id")
      : await supabase
          .from("unidades")
          .insert({ ...v, ...orden })
          .select("id");

    if (error || !data?.length) {
      setAviso({ texto: NO_SE_GUARDO, error: true });
      return;
    }
    await cargar();
    terminarEn({ id: "unidad", unidadId: data[0].id });
    setAviso({
      texto: actual
        ? "Cambios guardados"
        : "Unidad creada. Ahora agregue su material",
    });
  }

  async function guardarOrden(
    tabla: "unidades" | "recursos",
    ids: string[]
  ): Promise<boolean> {
    const antes = new Map(
      (tabla === "unidades" ? unidades : recursos).map((x) => [x.id, x.orden])
    );
    // Solo las que se movieron: guardar una fila le cambia la fecha.
    const resultados = await Promise.all(
      ids
        .map((id, orden) => ({ id, orden }))
        .filter(({ id, orden }) => antes.get(id) !== orden)
        .map(({ id, orden }) =>
          supabase.from(tabla).update({ orden }).eq("id", id).select("id")
        )
    );
    await cargar();
    if (resultados.some((r) => r.error || !r.data?.length)) {
      setAviso({
        texto: "No se guardó el orden completo. Inténtelo de nuevo.",
        error: true,
      });
      return false;
    }
    limpiar();
    setAviso({ texto: "Nuevo orden guardado" });
    return true;
  }

  function eliminar(
    tabla: "unidades" | "recursos",
    id: string,
    destino: Pantalla,
    textos: { titulo: string; texto: string; hecho: string }
  ) {
    setPregunta({
      titulo: textos.titulo,
      texto: textos.texto,
      cancelar: "No, conservar",
      aceptar: "Sí, eliminar",
      peligro: true,
      alAceptar: async () => {
        const { data, error } = await supabase
          .from(tabla)
          .delete()
          .eq("id", id)
          .select("id");
        if (error || !data?.length) {
          setAviso({
            texto: "No se eliminó. Revise su internet e inténtelo de nuevo.",
            error: true,
          });
          return;
        }
        await cargar();
        terminarEn(destino);
        setAviso({ texto: textos.hecho });
      },
    });
  }

  function salir() {
    setPregunta({
      titulo: "¿Quiere salir?",
      texto: sinGuardar.current
        ? "Tiene cambios sin guardar y se van a perder. Para volver a entrar necesitará su correo y su contraseña."
        : "Para volver a entrar necesitará su correo y su contraseña.",
      cancelar: "Quedarme",
      aceptar: "Sí, salir",
      alAceptar: async () => {
        limpiar();
        await supabase.auth.signOut();
        router.push("/admin/login");
      },
    });
  }

  // --- Pantallas ---
  if (carga !== "lista") {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <Objeto nombre="templo" className="h-28 w-28" />
        <p className="text-2xl font-extrabold" role="status">
          {carga === "cargando"
            ? "Abriendo su panel…"
            : "No se pudo abrir el panel"}
        </p>
        {carga === "fallo" && (
          <>
            <p className="text-[var(--p-suave)]">
              Revise su conexión a internet.
            </p>
            <Boton
              onClick={() => {
                setCarga("cargando");
                cargar();
              }}
            >
              Intentar de nuevo
            </Boton>
          </>
        )}
      </div>
    );
  }

  function contenido() {
    switch (pantalla.id) {
      case "inicio":
        return (
          <Inicio
            unidades={unidades}
            recursos={recursos}
            uso={uso}
            onIr={ir}
            onSalir={salir}
          />
        );

      case "alumnos":
        return (
          <Alumnos uso={uso} unidades={unidades} recursos={recursos} onIr={ir} />
        );

      case "unidades":
        return (
          <Unidades
            categoria={pantalla.categoria}
            unidades={unidades}
            recursos={recursos}
            onIr={ir}
            onGuardarOrden={(ids) => guardarOrden("unidades", ids)}
            onTocado={tocar}
            onLimpio={limpiar}
          />
        );

      case "unidad": {
        const unidad = unidades.find((u) => u.id === pantalla.unidadId);
        if (!unidad) return <NoEsta onIr={ir} />;
        return (
          <UnidadVista
            unidad={unidad}
            recursos={recursos}
            uso={uso}
            onIr={ir}
            onGuardarOrden={(ids) => guardarOrden("recursos", ids)}
            onTocado={tocar}
            onLimpio={limpiar}
          />
        );
      }

      case "material": {
        const recurso = recursos.find((r) => r.id === pantalla.recursoId);
        if (pantalla.recursoId && !recurso) return <NoEsta onIr={ir} />;
        const unidad = unidades.find(
          (u) => u.id === (recurso?.unidad_id ?? pantalla.unidadId)
        );
        const atras: Pantalla = unidad
          ? { id: "unidad", unidadId: unidad.id }
          : { id: "inicio" };
        return (
          <>
            <Regresar onClick={() => ir(atras)}>
              {unidad ? unidad.titulo : "Inicio"}
            </Regresar>
            <Encabezado
              objeto={recurso ? "tarea" : "libros"}
              titulo={recurso ? "Editar material" : "Subir material nuevo"}
              detalle={
                recurso
                  ? "Cambie lo que necesite y toque Guardar cambios."
                  : "Llene lo que necesite y toque Publicar material."
              }
            />
            <FormMaterial
              recurso={recurso}
              unidadId={unidad?.id}
              unidades={unidades}
              onGuardar={(v) => guardarMaterial(v, recurso)}
              onCancelar={() => ir(atras)}
              onTocado={tocar}
              onEliminar={
                recurso &&
                (() =>
                  eliminar("recursos", recurso.id, atras, {
                    titulo: "¿Eliminar este material?",
                    texto: `“${recurso.titulo}” dejará de verse en el portal. Esto no se puede deshacer.`,
                    hecho: "Material eliminado",
                  }))
              }
            />
          </>
        );
      }

      case "datos-unidad": {
        const unidad = unidades.find((u) => u.id === pantalla.unidadId);
        if (pantalla.unidadId && !unidad) return <NoEsta onIr={ir} />;
        const categoria: Categoria = unidad?.categoria ?? pantalla.categoria;
        const atras: Pantalla = unidad
          ? { id: "unidad", unidadId: unidad.id }
          : { id: "unidades", categoria };
        const cuantos = recursos.filter(
          (r) => r.unidad_id === unidad?.id
        ).length;
        return (
          <>
            <Regresar onClick={() => ir(atras)}>
              {unidad ? `Material de ${unidad.titulo}` : "Todas las unidades"}
            </Regresar>
            <Encabezado
              objeto="carpeta"
              titulo={unidad ? "Editar la unidad" : "Nueva unidad"}
              detalle={
                unidad
                  ? "Aquí cambia el nombre y la portada. El material se cambia dentro de la unidad."
                  : "Después de crearla podrá agregar su material."
              }
            />
            <FormUnidad
              unidad={unidad}
              categoria={categoria}
              onGuardar={(v) => guardarUnidad(v, unidad)}
              onCancelar={() => ir(atras)}
              onTocado={tocar}
              onEliminar={
                unidad &&
                (() =>
                  eliminar(
                    "unidades",
                    unidad.id,
                    { id: "unidades", categoria },
                    {
                      titulo: "¿Eliminar esta unidad?",
                      texto: cuantos
                        ? `Se eliminará “${unidad.titulo}” con todo lo que tiene dentro: ${cuantos} ${cuantos === 1 ? "material" : "materiales"}. Esto no se puede deshacer.`
                        : `Se eliminará “${unidad.titulo}”, que está vacía. Esto no se puede deshacer.`,
                      hecho: "Unidad eliminada",
                    }
                  ))
              }
            />
          </>
        );
      }
    }
  }

  const direccion = urlDePantalla(pantalla);

  return (
    <>
      <Menu pantalla={pantalla} onIr={ir} onSalir={salir} />
      <div className="px-4 pb-36 pt-6 lg:pb-16 lg:pl-[19rem] lg:pr-6">
        {/* La clave rehace la pantalla al cambiar de una a otra, para que un
            formulario no arranque con lo del anterior. */}
        <main key={direccion} className="p-entra mx-auto max-w-6xl">
          {contenido()}
        </main>
      </div>
      <Confirmar pregunta={pregunta} onCerrar={cerrarPregunta} />
      <AvisoFlotante aviso={aviso} onCerrar={cerrarAviso} />
    </>
  );
}

function NoEsta({ onIr }: { onIr: (p: Pantalla) => void }) {
  return (
    <>
      <Encabezado
        objeto="carpeta"
        titulo="Esto ya no está"
        detalle="Puede que se haya eliminado."
      />
      <Boton
        onClick={() => onIr({ id: "unidades", categoria: CATEGORIA_INICIAL })}
      >
        Ver mis unidades
      </Boton>
    </>
  );
}
