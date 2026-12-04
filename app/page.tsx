import { Navbar } from "@/components/navbar";
import { HandWrittenTitle } from "@/components/ui/hand-writing-text";
import { GateSelector } from "@/components/gate-selector";
import { CATEGORIAS_PUBLICAS } from "@/lib/categorias";
import { MATERIA } from "@/lib/materia";

export default function Home() {
  // Pedir que "selecciones tu nivel" cuando solo hay uno encendido suena a
  // que falta algo. El texto sigue a lo que de verdad hay publicado.
  const subtitulo =
    CATEGORIAS_PUBLICAS.length > 1
      ? "Selecciona tu nivel educativo para acceder a los recursos de estudio."
      : "Entra para acceder a los recursos de estudio.";

  return (
    <>
      <Navbar />
      <section className="px-6 pt-6 pb-2">
        <div className="mx-auto max-w-7xl">
          <HandWrittenTitle
            title={MATERIA}
            subtitle={subtitulo}
            strokeColor="text-ds-primary"
          />
        </div>
      </section>
      <main className="mx-auto max-w-7xl flex-1 px-6 py-12">
        <GateSelector />
      </main>
    </>
  );
}
