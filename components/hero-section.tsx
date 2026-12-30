import { CATEGORIAS } from "@/lib/categorias";
import type { Categoria } from "@/lib/types/database";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  /** Sin categoria, usa el morado de la marca. */
  categoria?: Categoria;
}

export function HeroSection({ title, subtitle, categoria }: HeroSectionProps) {
  const c = categoria ? CATEGORIAS[categoria] : null;

  const estilos = c
    ? {
        gradient: `linear-gradient(135deg, ${c.glow} 0%, ${c.light} 40%, ${c.base} 100%)`,
        shadow: `0 4px 24px ${c.wash}, 0 1.5px 6px ${c.wash}`,
        titleColor: c.onLight,
        subtitleColor: c.accent,
      }
    : {
        gradient:
          "linear-gradient(135deg, var(--hero-from) 0%, var(--hero-to) 100%)",
        shadow: "var(--hero-shadow)",
        titleColor: "var(--ds-on-surface)",
        subtitleColor: "var(--ds-on-surface-variant)",
      };

  return (
    <section className="px-6 pt-6 pb-2">
      <div className="mx-auto max-w-7xl">
        <div
          className="rounded-2xl px-6 py-7 md:px-12 md:py-14"
          style={{ background: estilos.gradient, boxShadow: estilos.shadow }}
        >
          <h1
            className="font-headline text-[1.75rem] font-extrabold leading-tight tracking-tight md:text-5xl"
            style={{ color: estilos.titleColor }}
          >
            {title}
          </h1>
          <p
            className="mt-2 max-w-2xl text-sm md:mt-4 md:text-lg"
            style={{ color: estilos.subtitleColor }}
          >
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
