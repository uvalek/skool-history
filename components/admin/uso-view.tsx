"use client";

import { useMemo } from "react";
import { Eye, EyeOff, FileDown, Play, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/admin/stat-card";
import { EtiquetaTipo } from "@/components/etiqueta-tipo";
import { fechaCompleta, tiempoRelativo, ultimosDias } from "@/lib/fechas";
import type { Recurso, ResumenDeUso, Unidad } from "@/lib/types/database";

/** Ventana que mide el resumen. Debe coincidir con la que pide el panel. */
export const DIAS_DE_USO = 30;

interface UsoViewProps {
  /** Nulo mientras no haya datos que leer. */
  resumen: ResumenDeUso | null;
  unidades: Unidad[];
  recursos: Recurso[];
  onAbrirUnidad: (unidad: Unidad) => void;
  onEditarRecurso: (recurso: Recurso) => void;
}

/** Barras de un dia por columna, incluidos los dias sin ninguna visita. */
function Actividad({ porDia }: { porDia: { dia: string; n: number }[] }) {
  const conteos = useMemo(
    () => new Map(porDia.map((d) => [d.dia, d.n])),
    [porDia]
  );
  const dias = useMemo(() => ultimosDias(DIAS_DE_USO), []);
  const maximo = Math.max(1, ...porDia.map((d) => d.n));

  return (
    <div className="flex h-16 items-end gap-[3px]" aria-hidden>
      {dias.map((dia) => {
        const n = conteos.get(dia) || 0;
        return (
          <div
            key={dia}
            title={`${fechaCompleta(`${dia}T12:00:00Z`)}: ${n}`}
            className="flex-1 rounded-sm bg-ds-primary transition-all"
            style={{
              // Un hilo de 2px en los dias vacios: la linea base deja ver que
              // el dia existe y estuvo en cero, en vez de desaparecer.
              height: n === 0 ? "2px" : `${Math.max(8, (n / maximo) * 100)}%`,
              opacity: n === 0 ? 0.25 : 1,
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Lo unico que el portal puede decirle a la profesora sobre sus alumnos.
 *
 * Sin cuentas no hay a quien contar, asi que aqui no hay personas: hay cosas
 * que se abrieron y cuando. La cifra que mas se parece a "cuantos" son las
 * sesiones, y aun esas cuentan veces que alguien se sento a estudiar, no
 * alumnos distintos. Esta escrito en esas palabras a proposito, para que
 * nadie lea de aqui una asistencia que no existe.
 */
export function UsoView({
  resumen,
  unidades,
  recursos,
  onAbrirUnidad,
  onEditarRecurso,
}: UsoViewProps) {
  const titulosDeUnidad = useMemo(
    () => new Map(unidades.map((u) => [u.id, u.titulo])),
    [unidades]
  );
  const unidadesPorId = useMemo(
    () => new Map(unidades.map((u) => [u.id, u])),
    [unidades]
  );
  const recursosPorId = useMemo(
    () => new Map(recursos.map((r) => [r.id, r])),
    [recursos]
  );

  // Lo que nadie ha abierto en la ventana. Es la lista accionable: dice donde
  // esta gastando trabajo sin que nadie lo lea.
  const sinAbrir = useMemo(() => {
    if (!resumen) return [];
    const vistos = new Set(resumen.recursos_vistos);
    return recursos.filter((r) => !vistos.has(r.id));
  }, [resumen, recursos]);

  // Mientras nadie haya abierto un documento o un video, el numero de la lista
  // son las visitas: una columna de ceros parece que el portal no se usa.
  const hayMaterial = Boolean(
    resumen && resumen.documentos_abiertos + resumen.videos_vistos > 0
  );

  // Sin resumen la seccion entera desaparece. No es lo mismo que cero visitas:
  // eso llega como un resumen lleno de ceros y si se muestra. Nulo significa
  // que el dato no se pudo leer, y una seccion vacia sin explicacion haria
  // pensar que nadie entra.
  if (!resumen) return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-2xl font-bold text-ds-on-surface">
          Uso del portal
        </h2>
        <p className="mt-1 text-sm text-ds-on-surface-variant">
          Ultimos {DIAS_DE_USO} dias. Son visitas anonimas: el portal no pide
          cuenta a los alumnos, asi que no sabe quien entro, solo que se abrio.
          Los documentos y videos se cuentan desde el 29 de diciembre de 2026.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Veces que entraron"
          value={resumen.sesiones}
          detail="Visitas al portal, no alumnos distintos"
          icon={Users}
        />
        <StatCard
          label="Documentos abiertos"
          value={resumen.documentos_abiertos}
          detail="Tocaron el archivo, no solo su pagina"
          icon={FileDown}
        />
        <StatCard
          label="Videos vistos"
          value={resumen.videos_vistos}
          detail="Le dieron play"
          icon={Play}
        />
        <StatCard
          label="Paginas de material"
          value={resumen.recursos_abiertos}
          detail={
            resumen.ultima
              ? `Ultima visita ${tiempoRelativo(resumen.ultima)}`
              : "Sin visitas todavia"
          }
          icon={Eye}
        />
      </div>

      <Card className="ring-0 admin-card shadow-editorial">
        <CardHeader>
          <CardTitle className="font-headline text-base text-ds-on-surface">
            Actividad por dia
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Actividad porDia={resumen.por_dia} />
          <div className="mt-2 flex justify-between text-xs text-ds-on-surface-variant">
            <span>Hace {DIAS_DE_USO} dias</span>
            <span>Hoy</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="ring-0 admin-card shadow-editorial">
          <CardHeader>
            <CardTitle className="font-headline text-base text-ds-on-surface">
              Lo mas abierto
              <span className="ml-2 text-sm font-normal text-ds-on-surface-variant">
                {hayMaterial ? "documentos y videos" : "visitas a su pagina"}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {resumen.por_recurso.length > 0 ? (
              <div className="space-y-1">
                {resumen.por_recurso.map(({ recurso_id, n, material }) => {
                  const recurso = recursosPorId.get(recurso_id);
                  if (!recurso) return null;
                  return (
                    <button
                      key={recurso_id}
                      onClick={() => onEditarRecurso(recurso)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ds-surface-container-high"
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ds-surface-container-highest text-sm font-semibold text-ds-primary">
                        {hayMaterial ? material : n}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-ds-on-surface">
                          {recurso.titulo}
                        </span>
                        <span className="block truncate text-xs text-ds-on-surface-variant">
                          {(recurso.unidad_id &&
                            titulosDeUnidad.get(recurso.unidad_id)) ||
                            "Sin unidad"}
                          {hayMaterial &&
                            ` · ${n === 1 ? "1 visita" : `${n} visitas`} a su pagina`}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-ds-on-surface-variant">
                Nadie ha abierto ningun material todavia.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="ring-0 admin-card shadow-editorial">
          <CardHeader>
            <CardTitle className="font-headline text-base text-ds-on-surface">
              Nadie lo ha abierto
              <span className="ml-2 text-sm font-normal text-ds-on-surface-variant">
                {sinAbrir.length}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            {sinAbrir.length > 0 ? (
              <div className="space-y-1">
                {sinAbrir.slice(0, 8).map((recurso) => (
                  <button
                    key={recurso.id}
                    onClick={() => onEditarRecurso(recurso)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ds-surface-container-high"
                  >
                    <EyeOff className="h-4 w-4 shrink-0 text-ds-on-surface-variant" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-ds-on-surface">
                        {recurso.titulo}
                      </span>
                      <span className="block truncate text-xs text-ds-on-surface-variant">
                        {(recurso.unidad_id &&
                          titulosDeUnidad.get(recurso.unidad_id)) ||
                          "Sin unidad"}
                      </span>
                    </span>
                    <EtiquetaTipo tipo={recurso.tipo} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-ds-on-surface-variant">
                Todo el material se ha abierto al menos una vez.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {resumen.por_unidad.length > 0 && (
        <Card className="ring-0 admin-card shadow-editorial">
          <CardHeader>
            <CardTitle className="font-headline text-base text-ds-on-surface">
              Unidades mas visitadas
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-1">
              {resumen.por_unidad.map(({ unidad_id, n }) => {
                const unidad = unidadesPorId.get(unidad_id);
                if (!unidad) return null;
                return (
                  <button
                    key={unidad_id}
                    onClick={() => onAbrirUnidad(unidad)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-ds-surface-container-high"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ds-surface-container-highest text-sm font-semibold text-ds-primary">
                      {n}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ds-on-surface">
                      {unidad.titulo}
                    </span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
