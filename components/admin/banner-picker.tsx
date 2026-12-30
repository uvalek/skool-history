"use client";

import { useRef, useState } from "react";
import { ImagePlus, Link2, X } from "lucide-react";
import { Boton } from "@/components/admin/piezas";
import { Portada } from "@/components/admin/unidades";
import { createClient } from "@/lib/supabase/client";
import type { UnidadColor } from "@/lib/types/database";

/** Debe coincidir con el limite configurado en el bucket de Supabase. */
const MAX_BYTES = 5 * 1024 * 1024;

interface BannerPickerProps {
  value: string | null;
  onChange: (url: string | null) => void;
  color: UnidadColor;
}

export function BannerPicker({ value, onChange, color }: BannerPickerProps) {
  const [conEnlace, setConEnlace] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const inputArchivo = useRef<HTMLInputElement>(null);

  async function subirArchivo(file: File) {
    setError("");

    if (!file.type.startsWith("image/")) {
      setError("Ese archivo no es una imagen. Elija una foto (JPG o PNG).");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("La imagen pesa más de 5 MB. Elija una más ligera.");
      return;
    }

    setSubiendo(true);
    const supabase = createClient();
    // Nombre unico: evita colisiones y que una unidad pise el banner de otra.
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const ruta = `${crypto.randomUUID()}.${ext}`;

    const { error: errorSubida } = await supabase.storage
      .from("banners")
      .upload(ruta, file, { cacheControl: "3600" });

    if (errorSubida) {
      setError("No se pudo subir la imagen. Inténtelo de nuevo.");
      setSubiendo(false);
      return;
    }

    const { data } = supabase.storage.from("banners").getPublicUrl(ruta);
    onChange(data.publicUrl);
    setSubiendo(false);
  }

  return (
    <div>
      {/* Siempre visible, para ver la portada tal cual quedara. */}
      <Portada
        unidad={{ imagen_url: value, color }}
        className="mb-4 h-44 w-full max-w-md rounded-[22px]"
      />

      <div className="flex flex-wrap gap-3">
        <input
          ref={inputArchivo}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) subirArchivo(file);
          }}
        />
        <Boton
          tipo="suave"
          disabled={subiendo}
          onClick={() => inputArchivo.current?.click()}
        >
          <ImagePlus className="h-5 w-5" aria-hidden />
          {subiendo
            ? "Subiendo…"
            : value
              ? "Cambiar imagen"
              : "Elegir una imagen"}
        </Boton>
        <Boton
          tipo="suave"
          aria-expanded={conEnlace}
          onClick={() => setConEnlace(!conEnlace)}
        >
          <Link2 className="h-5 w-5" aria-hidden />
          Usar un enlace
        </Boton>
        {value && (
          <Boton
            tipo="suave"
            onClick={() => {
              onChange(null);
              setError("");
              if (inputArchivo.current) inputArchivo.current.value = "";
            }}
          >
            <X className="h-5 w-5" aria-hidden />
            Quitar la imagen
          </Boton>
        )}
      </div>

      {conEnlace && (
        <input
          className="p-campo mt-3"
          inputMode="url"
          aria-label="Enlace de la imagen"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          placeholder="Pegue aquí el enlace de la imagen"
        />
      )}

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-2xl bg-[var(--p-peligro-suave)] px-4 py-2.5 font-bold text-[var(--p-peligro)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
