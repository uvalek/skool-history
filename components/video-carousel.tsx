"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Objeto, claseBoton } from "@/components/basicos";
import { idDeYouTube } from "@/lib/enlaces";
import { alReproducir } from "@/lib/youtube";
import { cn } from "@/lib/utils";

interface VideoCarouselProps {
  videos: string[];
  titulo: string;
  /** Se le dio play a alguno. */
  onReproducir?: () => void;
}

export function VideoCarousel({
  videos,
  titulo,
  onReproducir,
}: VideoCarouselProps) {
  const [index, setIndex] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  // En una referencia para que volver a pintar no reconecte el reproductor.
  const avisarRef = useRef(onReproducir);
  useEffect(() => {
    avisarRef.current = onReproducir;
  });

  useEffect(() => {
    if (!iframeRef.current) return;
    return alReproducir(iframeRef.current, () => avisarRef.current?.());
  }, [index]);

  if (videos.length === 0) return null;

  const total = videos.length;
  const actual = videos[index];
  const videoId = idDeYouTube(actual);

  // Circular: con pocos videos es mas comodo que toparse con un extremo.
  const ir = (delta: number) => setIndex((i) => (i + delta + total) % total);

  return (
    <div
      className="space-y-3"
      onKeyDown={(e) => {
        if (total < 2) return;
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          ir(-1);
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          ir(1);
        }
      }}
      role="group"
      aria-roledescription="carrusel"
      aria-label={`Videos de ${titulo}`}
      tabIndex={total > 1 ? 0 : undefined}
    >
      {/* Aviso sobre el reproductor: si va debajo, muchos alumnos ni se
          enteran de que hay mas de un video. */}
      {total > 1 && (
        <div className="p-coral flex items-center gap-3 rounded-[22px] px-4 py-3">
          <Objeto nombre="claqueta" className="h-12 w-12" />
          <span>
            <span className="block text-xl font-extrabold leading-tight">
              Video {index + 1} de {total}
            </span>
            <span className="block text-base font-semibold">
              Pasa al siguiente con las flechas o con los números.
            </span>
          </span>
        </div>
      )}

      <div className="relative aspect-video w-full overflow-hidden rounded-[24px] bg-[var(--p-pozo)] shadow-[var(--p-sombra)]">
        {videoId ? (
          // La clave fuerza recargar el iframe al cambiar de video, para que
          // el anterior deje de reproducirse.
          <iframe
            key={videoId}
            ref={iframeRef}
            // enablejsapi deja que YouTube avise cuando empieza a reproducir.
            src={`https://www.youtube.com/embed/${videoId}?enablejsapi=1&playsinline=1`}
            title={`${titulo} — video ${index + 1} de ${total}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <Objeto nombre="claqueta" className="h-20 w-20" />
            <a
              href={actual}
              onClick={() => onReproducir?.()}
              target="_blank"
              rel="noopener noreferrer"
              className={claseBoton("principal")}
            >
              Ver el video
            </a>
          </div>
        )}

        {total > 1 && (
          <>
            <button
              onClick={() => ir(-1)}
              aria-label="Video anterior"
              className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--p-acento)] text-white shadow-lg"
            >
              <ChevronLeft className="h-7 w-7" aria-hidden />
            </button>
            <button
              onClick={() => ir(1)}
              aria-label="Video siguiente"
              className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--p-acento)] text-white shadow-lg"
            >
              <ChevronRight className="h-7 w-7" aria-hidden />
            </button>
          </>
        )}
      </div>

      {total > 1 && (
        <div className="flex flex-wrap justify-center gap-2">
          {videos.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Ir al video ${i + 1}`}
              aria-current={i === index}
              className={cn(
                "h-11 min-w-11 rounded-2xl px-3 font-bold",
                i === index
                  ? "bg-[var(--p-acento)] text-white"
                  : "bg-[var(--p-pozo)]"
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
