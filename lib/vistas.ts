"use client";

import type { Categoria } from "@/lib/types/database";

const CLAVE_SESION = "sesion";
const CLAVE_ENVIADAS = "vistas-enviadas";

/**
 * Identificador de la pestana, no de la persona.
 *
 * Es un numero al azar que nace al abrir el portal y muere al cerrar la
 * pestana. Sirve para dos cosas: no contar diez veces a quien recarga, y
 * darle a la profesora una idea de cuantas veces alguien se sento a estudiar
 * en vez de cuantos clics hubo. Como no sobrevive al cierre, no puede seguir
 * a nadie de un dia para otro ni unir lo que hizo en dos visitas.
 */
function idDeSesion(): string | null {
  try {
    let id = sessionStorage.getItem(CLAVE_SESION);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(CLAVE_SESION, id);
    }
    return id;
  } catch {
    // Sin almacenamiento no hay forma de no duplicar, asi que mejor no
    // registrar nada: una cuenta inflada enganaria mas que la falta de dato.
    return null;
  }
}

/** Lo que ya se conto en esta pestana, para no repetirlo. */
function yaEnviada(clave: string): boolean {
  try {
    const crudo = sessionStorage.getItem(CLAVE_ENVIADAS);
    const enviadas: string[] = crudo ? JSON.parse(crudo) : [];
    if (enviadas.includes(clave)) return true;
    sessionStorage.setItem(
      CLAVE_ENVIADAS,
      JSON.stringify([...enviadas, clave])
    );
    return false;
  } catch {
    return true;
  }
}

interface Vista {
  categoria: Categoria;
  unidadId: string;
  /** Nulo cuando solo se abrio la unidad. */
  recursoId?: string | null;
  /** Que paso: se vio la pagina, se abrio un archivo o se le dio play a un
      video. */
  accion?: "vista" | "documento" | "video";
}

/**
 * Anota que alguien abrio esto. No espera respuesta ni avisa de los errores:
 * el alumno vino a estudiar, y una estadistica que falla no deberia quitarle
 * ni un milisegundo ni llenarle la consola de rojo.
 */
export function registrarVista({
  categoria,
  unidadId,
  recursoId,
  accion = "vista",
}: Vista) {
  const sesion = idDeSesion();
  if (!sesion) return;

  const clave = `${unidadId}:${recursoId ?? ""}:${accion}`;
  if (yaEnviada(clave)) return;

  // Con fetch y keepalive en vez del cliente de Supabase: al tocar un
  // documento el telefono salta a la app de Drive y congela esta pagina, y una
  // peticion normal se cancelaria justo cuando habia algo que contar.
  fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/vistas`, {
    method: "POST",
    keepalive: true,
    headers: {
      apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify({
      categoria,
      unidad_id: unidadId,
      recurso_id: recursoId ?? null,
      sesion,
      accion,
    }),
  }).catch(() => {
    // Igual que arriba: en silencio.
  });
}
