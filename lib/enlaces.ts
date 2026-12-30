/** Pegar "drive.google.com/..." sin el https es de lo mas comun. */
export function completarEnlace(texto: string): string {
  const t = texto.trim();
  if (!t || /^https?:\/\//i.test(t)) return t;
  return /^[\w-]+(\.[\w-]+)+(\/|\?|$)/.test(t) ? `https://${t}` : t;
}

export function esEnlace(texto: string): boolean {
  try {
    return /^https?:$/.test(new URL(texto).protocol);
  } catch {
    return false;
  }
}

/** Incluye shorts, en vivo y enlaces con otros parametros antes de v=. */
export function idDeYouTube(url: string): string | null {
  const m = url.match(
    /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/
  );
  return m ? m[1] : null;
}

/** El portal solo sabe reproducir watch, embed y youtu.be: lo demas se pasa a
    esa forma para que el video no quede en blanco para el alumno. */
export function normalizarVideo(texto: string): string {
  const url = completarEnlace(texto);
  const id = idDeYouTube(url);
  if (!id) return url;
  return /youtube\.com\/(watch\?v=|embed\/)|youtu\.be\//.test(url)
    ? url
    : `https://www.youtube.com/watch?v=${id}`;
}
