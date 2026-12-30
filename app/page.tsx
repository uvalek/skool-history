import { Objeto } from "@/components/basicos";
import { GateSelector } from "@/components/gate-selector";
import { Navbar } from "@/components/navbar";
import { CATEGORIAS_PUBLICAS } from "@/lib/categorias";
import { MATERIA } from "@/lib/materia";
import { cn } from "@/lib/utils";

export default function Home() {
  // Pedir que "elijas tu grupo" cuando solo hay uno encendido suena a que
  // falta algo. El texto sigue a lo que de verdad hay publicado.
  const varios = CATEGORIAS_PUBLICAS.length > 1;

  return (
    <>
      <Navbar />
      <main
        className={cn(
          "p-entra mx-auto grid w-full max-w-7xl flex-1 content-start gap-4 px-3 py-4 sm:px-4 lg:content-center",
          !varios && "lg:grid-cols-[3fr_2fr]"
        )}
      >
        <section className="p-lila relative flex min-h-[27rem] flex-col justify-end overflow-hidden rounded-[30px] p-6 sm:p-10 lg:min-h-[32rem]">
          <Objeto
            nombre="templo"
            className="absolute right-4 top-5 h-40 w-40 sm:right-10 sm:top-8 sm:h-60 sm:w-60"
          />
          <Objeto
            nombre="globo"
            className="absolute left-5 top-8 h-20 w-20 sm:left-10 sm:top-12 sm:h-28 sm:w-28"
          />
          <Objeto
            nombre="anfora"
            className="absolute left-[34%] top-28 h-16 w-16 sm:left-[36%] sm:top-44 sm:h-24 sm:w-24"
          />
          <h1 className="max-w-2xl text-[2.5rem] font-extrabold leading-[1.05] sm:text-6xl">
            {MATERIA}
          </h1>
          <p className="mt-3 text-xl font-semibold">
            {varios
              ? "Elige tu grupo para ver el material de clase."
              : "Aquí está todo el material de clase."}
          </p>
        </section>
        <GateSelector />
      </main>
    </>
  );
}
