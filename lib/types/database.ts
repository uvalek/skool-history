export type Categoria = "secundaria" | "uatx" | "uvhm";

// --- Unidades ---
export type UnidadColor =
  | "purple"
  | "blue"
  | "teal"
  | "green"
  | "yellow"
  | "orange"
  | "rose"
  | "slate";

export interface Unidad {
  id: string;
  created_at: string;
  updated_at: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  orden: number;
  color: UnidadColor;
  /** Banner de la tarjeta: URL externa o archivo subido al bucket "banners". */
  imagen_url: string | null;
}

export interface UnidadInsert {
  titulo: string;
  descripcion?: string;
  categoria: Categoria;
  orden?: number;
  color?: UnidadColor;
  imagen_url?: string | null;
}

export interface UnidadUpdate {
  titulo?: string;
  descripcion?: string;
  categoria?: Categoria;
  orden?: number;
  color?: UnidadColor;
  imagen_url?: string | null;
}

// --- Recursos ---

/**
 * Que clase de material es un recurso. El catalogo con etiquetas, iconos y
 * cuales cuentan para el progreso vive en lib/tipos-recurso.ts.
 */
export type TipoRecurso = "teoria" | "actividad" | "evaluacion" | "referencia";

export interface Recurso {
  id: string;
  created_at: string;
  updated_at: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  tipo: TipoRecurso;
  urls_video: string[];
  urls_recurso: string[];
  unidad_id: string | null;
  orden: number;
}

export interface RecursoInsert {
  titulo: string;
  descripcion?: string;
  categoria: Categoria;
  tipo?: TipoRecurso;
  urls_video: string[];
  urls_recurso: string[];
  unidad_id: string;
  orden?: number;
}

export interface RecursoUpdate {
  titulo?: string;
  descripcion?: string;
  categoria?: Categoria;
  tipo?: TipoRecurso;
  urls_video?: string[];
  urls_recurso?: string[];
  unidad_id?: string;
  orden?: number;
}

// Unidad con sus recursos incluidos
export interface UnidadConRecursos extends Unidad {
  recursos: Recurso[];
}

// --- Uso del portal ---

/**
 * Lo que devuelve la funcion resumen_de_uso. Son agregados: ninguna fila
 * individual llega al panel, y no hay nada que identifique a una persona.
 */
export interface ResumenDeUso {
  unidades_abiertas: number;
  recursos_abiertos: number;
  /** Toques a un archivo, no solo a su pagina. */
  documentos_abiertos: number;
  /** Videos a los que se les dio play. */
  videos_vistos: number;
  /** Veces que alguien abrio el portal, no personas distintas. */
  sesiones: number;
  ultima: string | null;
  por_dia: { dia: string; n: number }[];
  por_unidad: { unidad_id: string; n: number }[];
  /** n: veces que se vio la pagina; material: veces que se abrio su contenido. */
  por_recurso: { recurso_id: string; n: number; material: number }[];
  /** Ids de los recursos con al menos una visita en la ventana. */
  recursos_vistos: string[];
}
