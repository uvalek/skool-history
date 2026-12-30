"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Objeto } from "@/components/basicos";
import { ThemeToggle } from "@/components/theme-toggle";
import { CATEGORIAS, CATEGORIAS_PUBLICAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";

const claseEnlace =
  "flex min-h-11 items-center gap-2 rounded-2xl px-3 text-base font-bold transition-colors sm:px-4";

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-3 z-40 mx-auto mt-3 w-full max-w-7xl px-3 sm:px-4">
      <div className="p-vidrio flex items-center justify-between gap-2 rounded-[24px] p-1.5 pl-3">
        <Link
          href="/"
          aria-label="Elizaveta, inicio"
          className="flex min-h-11 shrink-0 items-center gap-2"
        >
          <Objeto nombre="templo" className="h-9 w-9" />
          {/* En pantallas muy angostas queda solo el templo. */}
          <span className="hidden text-xl font-extrabold tracking-tight min-[350px]:inline">
            Elizaveta
          </span>
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-1">
          {CATEGORIAS_PUBLICAS.map((id) => {
            const activa = pathname?.startsWith(`/${id}`);
            return (
              <Link
                key={id}
                href={`/${id}`}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  claseEnlace,
                  activa ? "p-lila" : "hover:bg-[var(--p-carta2)]"
                )}
              >
                {CATEGORIAS[id].label}
              </Link>
            );
          })}
          <ThemeToggle
            compacto
            className={cn(claseEnlace, "hover:bg-[var(--p-carta2)]")}
          />
        </nav>
      </div>
    </header>
  );
}
