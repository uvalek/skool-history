"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen } from "lucide-react";
import { CATEGORIAS, CATEGORIAS_PUBLICAS } from "@/lib/categorias";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 glass-card border-b ghost-border">
      {/* Todo se aprieta en el telefono. Al agregar el boton de tema la barra
          dejo de caber a 375px y la pagina entera se podia arrastrar de lado,
          que es justo el ancho con el que entra la mayoria de los alumnos. */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <BookOpen className="h-5 w-5 text-ds-primary sm:h-6 sm:w-6" />
          {/* Por debajo de 340px no cabe ni apretando: ahi queda solo el
              icono, que sigue llevando al inicio. */}
          <span className="hidden font-headline text-base font-bold tracking-tight text-ds-on-surface min-[340px]:inline sm:text-lg">
            Elizaveta
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-2">
          {CATEGORIAS_PUBLICAS.map((id) => {
            const c = CATEGORIAS[id];
            const activa = pathname?.startsWith(`/${id}`);
            return (
              <Link
                key={id}
                href={`/${id}`}
                className="rounded-full px-2 py-1.5 text-xs font-semibold transition-all sm:px-4 sm:text-sm"
                style={
                  activa
                    ? { backgroundColor: c.accent, color: c.onAccent }
                    : undefined
                }
              >
                {activa ? (
                  c.label
                ) : (
                  <span className="text-ds-on-surface-variant transition-colors hover:text-ds-primary">
                    {c.label}
                  </span>
                )}
              </Link>
            );
          })}
          <ThemeToggle className="ml-0.5 sm:ml-1" />
        </nav>
      </div>
    </header>
  );
}
