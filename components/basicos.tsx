import { cn } from "@/lib/utils";

/** Los objetos 3D de public/3d (Fluent Emoji, licencia MIT). */
export type NombreObjeto =
  | "anfora"
  | "birrete"
  | "carpeta"
  | "casa"
  | "claqueta"
  | "documento"
  | "fichas"
  | "fiesta"
  | "globo"
  | "grafica"
  | "libro"
  | "libros"
  | "ojos"
  | "pergamino"
  | "tarea"
  | "templo";

/** Siempre decorativo: el texto de al lado ya dice que es. */
export function Objeto({
  nombre,
  className,
}: {
  nombre: NombreObjeto;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/3d/${nombre}.png`}
      alt=""
      draggable={false}
      className={cn("p-objeto shrink-0 object-contain", className)}
    />
  );
}

const estilosBoton = {
  principal: "bg-[var(--p-acento)] text-[var(--p-en-acento)] hover:brightness-110",
  suave:
    "bg-[var(--p-carta2)] text-[var(--p-tinta)] shadow-[inset_0_0_0_2px_var(--p-linea)] hover:shadow-[inset_0_0_0_2px_var(--p-acento-fuerte)]",
  peligro:
    "bg-[var(--p-peligro-suave)] text-[var(--p-peligro)] hover:brightness-95",
} as const;

/** Clases del boton, para usarlas tambien en enlaces. */
export function claseBoton(
  tipo: keyof typeof estilosBoton = "principal",
  className?: string
) {
  return cn(
    "inline-flex min-h-14 items-center justify-center gap-2.5 rounded-2xl px-6 text-lg font-bold transition-all active:scale-[0.98] disabled:opacity-60",
    estilosBoton[tipo],
    className
  );
}

export function Boton({
  tipo = "principal",
  className,
  ...props
}: React.ComponentProps<"button"> & { tipo?: keyof typeof estilosBoton }) {
  return (
    <button type="button" className={claseBoton(tipo, className)} {...props} />
  );
}
