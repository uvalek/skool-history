import Link from "next/link";
import { Objeto, claseBoton } from "@/components/basicos";

export default function NoEncontrada() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
      <Objeto nombre="anfora" className="h-32 w-32" />
      <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">
        Esta página no existe
      </h1>
      <p className="mt-2 text-[var(--p-suave)]">
        Puede que el material se haya movido o que el enlace esté incompleto.
      </p>
      <Link href="/" className={claseBoton("principal", "mt-6")}>
        Ir al inicio
      </Link>
    </main>
  );
}
