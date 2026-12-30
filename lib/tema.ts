export type Tema = "claro" | "oscuro";

/** Clave en localStorage. Solo guarda algo si alguien eligio. */
export const CLAVE_TEMA = "tema";

/**
 * Se ejecuta antes del primer pintado, dentro de <head>.
 *
 * El sitio abre en claro; este script pone la clase "dark" solo a quien pidio
 * oscuro. Al correr antes de que el navegador pinte, nadie ve el destello del
 * otro tema.
 *
 * El try/catch es necesario: en navegacion privada o con las cookies
 * bloqueadas, leer localStorage lanza excepcion, y sin capturarla el script
 * reventaria antes de que cargue el resto de la pagina.
 */
export const SCRIPT_TEMA = `try{if(localStorage.getItem(${JSON.stringify(
  CLAVE_TEMA
)})==="oscuro"){document.documentElement.classList.add("dark")}}catch(e){}`;
