import { MATERIA } from "@/lib/materia";
import type { Categoria } from "@/lib/types/database";

/**
 * Fuente unica de verdad de las categorias: etiqueta, ruta y paleta.
 * Antes cada color vivia repetido en la navbar, el selector de nivel, el hero,
 * la tarjeta, la vista de unidad y el panel; agregar una categoria obligaba a
 * tocarlos todos.
 */
export interface CategoriaConfig {
  id: Categoria;
  /** Nombre visible. */
  label: string;
  /**
   * Si los alumnos la ven. En falso la categoria desaparece del inicio, de la
   * barra superior y de su propia direccion, pero sigue entera en el panel y
   * en la base: no se borra nada, solo se deja de publicar. Volver a mostrarla
   * es cambiar este valor a true.
   */
  visible: boolean;
  /** Texto de apoyo en el selector de nivel. */
  descripcion: string;
  /** Encabezado de la pagina de la categoria. */
  heroTitulo: string;
  heroSubtitulo: string;

  /** Clase de color de sus baldosas, definida en app/estilo.css. */
  color: "p-verde" | "p-ambar" | "p-cielo";
}

export const CATEGORIAS: Record<Categoria, CategoriaConfig> = {
  secundaria: {
    id: "secundaria",
    label: "Secundaria",
    // Apagada en diciembre de 2026: la maestra solo esta dando UATX.
    visible: false,
    descripcion: `Material de ${MATERIA} para nivel secundario`,
    // El titulo es la materia a secas: pegarle la sede lo partia en cuatro
    // renglones de letra enorme en el telefono. Quien entra ya sabe por que
    // puerta entro, y la barra de arriba se lo sigue diciendo.
    heroTitulo: MATERIA,
    heroSubtitulo: "Material de clase para el nivel secundario.",
    color: "p-verde",
  },
  uatx: {
    id: "uatx",
    label: "UATX",
    visible: true,
    descripcion: `Material de ${MATERIA} para la Universidad Autónoma de Tlaxcala`,
    heroTitulo: MATERIA,
    heroSubtitulo:
      "Material de clase para la Universidad Autónoma de Tlaxcala.",
    color: "p-ambar",
  },
  uvhm: {
    id: "uvhm",
    label: "UVHM",
    // Apagada en diciembre de 2026: la maestra solo esta dando UATX.
    visible: false,
    descripcion: `Material de ${MATERIA} para la Universidad Virtual Hispánica de México`,
    heroTitulo: MATERIA,
    heroSubtitulo:
      "Material de clase para la Universidad Virtual Hispánica de México.",
    color: "p-cielo",
  },
};

/** Orden en que aparecen en la navegacion y el selector de nivel. */
export const CATEGORIAS_ORDEN: Categoria[] = ["secundaria", "uatx", "uvhm"];

/**
 * Las que de verdad ve un alumno. El panel sigue usando CATEGORIAS_ORDEN, que
 * las trae todas: la profesora tiene que poder entrar a lo que no esta
 * publicado para prepararlo antes de encenderlo.
 */
export const CATEGORIAS_PUBLICAS: Categoria[] = CATEGORIAS_ORDEN.filter(
  (id) => CATEGORIAS[id].visible
);

export function esCategoria(valor: string): valor is Categoria {
  return valor in CATEGORIAS;
}

/**
 * Para las rutas publicas. Sin esto, una categoria apagada seguiria abierta a
 * quien tuviera la direccion guardada o la encontrara en Google, que es
 * justamente lo que se quiere evitar.
 */
export function esCategoriaPublica(valor: string): valor is Categoria {
  return esCategoria(valor) && CATEGORIAS[valor].visible;
}
