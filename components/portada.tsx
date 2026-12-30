import { Objeto } from "@/components/basicos";
import { getFolderColor } from "@/lib/folder-colors";
import { cn } from "@/lib/utils";
import type { Unidad } from "@/lib/types/database";

/** La imagen de la unidad o, si no tiene, su color con la carpeta 3D. */
export function Portada({
  unidad,
  className,
}: {
  unidad: Pick<Unidad, "imagen_url" | "color">;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden",
        className
      )}
      style={{ background: getFolderColor(unidad.color).bgHex }}
    >
      {unidad.imagen_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={unidad.imagen_url}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <Objeto nombre="carpeta" className="h-[70%] w-[70%]" />
      )}
    </div>
  );
}
