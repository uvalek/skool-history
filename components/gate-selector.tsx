import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Objeto } from "@/components/basicos";
import { CATEGORIAS, CATEGORIAS_PUBLICAS } from "@/lib/categorias";
import { cn } from "@/lib/utils";

export function GateSelector() {
  return (
    <div
      className={cn(
        "grid gap-4",
        CATEGORIAS_PUBLICAS.length > 1 && "md:grid-cols-2 lg:grid-cols-3"
      )}
    >
      {CATEGORIAS_PUBLICAS.map((id) => {
        const c = CATEGORIAS[id];
        return (
          <Link
            key={id}
            href={`/${id}`}
            className={cn(
              "relative flex min-h-72 flex-col justify-end overflow-hidden rounded-[30px] p-6 transition-transform hover:-translate-y-0.5 active:scale-[0.99] sm:p-8",
              c.color
            )}
          >
            <Objeto
              nombre="birrete"
              className="absolute right-4 top-4 h-28 w-28 sm:right-6 sm:h-36 sm:w-36"
            />
            <h2 className="text-4xl font-extrabold">{c.label}</h2>
            <p className="mt-1 max-w-md text-lg font-semibold leading-snug">
              {c.descripcion}
            </p>
            <span className="mt-5 inline-flex min-h-14 items-center gap-2 self-start rounded-2xl bg-[#33230a] px-6 text-lg font-bold text-white">
              Entrar
              <ArrowRight className="h-5 w-5" aria-hidden />
            </span>
          </Link>
        );
      })}
    </div>
  );
}
