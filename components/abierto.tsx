import { Check } from "lucide-react";

/** Palomita de lo que el alumno ya abrio. */
export function Abierto() {
  return (
    <span className="p-verde flex h-7 w-7 shrink-0 items-center justify-center rounded-full">
      <Check className="h-4 w-4" strokeWidth={3.5} aria-label="Ya lo abriste" />
    </span>
  );
}
