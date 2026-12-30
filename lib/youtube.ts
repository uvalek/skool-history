"use client";

/**
 * Aviso de "le dieron play" para un iframe de YouTube.
 *
 * El video vive en otro dominio, asi que un toque dentro de el no llega a esta
 * pagina. La API oficial si avisa cuando empieza a reproducirse. Si el script
 * no carga, el video funciona igual y solo se pierde la cuenta.
 */
interface ApiYouTube {
  Player: new (
    el: HTMLIFrameElement,
    opciones: { events: { onStateChange: (e: { data: number }) => void } }
  ) => unknown;
}

declare global {
  interface Window {
    YT?: ApiYouTube;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const REPRODUCIENDO = 1;
let cargando: Promise<ApiYouTube> | null = null;

function cargarApi(): Promise<ApiYouTube> {
  cargando ??= new Promise((listo) => {
    if (window.YT?.Player) return listo(window.YT);
    window.onYouTubeIframeAPIReady = () => listo(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    document.head.appendChild(script);
  });
  return cargando;
}

/** Devuelve como dejar de escuchar. No destruye el reproductor: eso quitaria
    del DOM un iframe que es de React. */
export function alReproducir(iframe: HTMLIFrameElement, avisar: () => void) {
  let activo = true;
  cargarApi().then((YT) => {
    if (!activo || !iframe.isConnected) return;
    new YT.Player(iframe, {
      events: {
        onStateChange: (e) => {
          if (activo && e.data === REPRODUCIENDO) avisar();
        },
      },
    });
  });
  return () => {
    activo = false;
  };
}
