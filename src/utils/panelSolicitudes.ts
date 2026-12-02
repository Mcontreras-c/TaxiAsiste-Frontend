// Estado del panel flotante de Solicitudes (pendientes / en curso / reservas): que seccion
// quedo desplegada y cuando avisar de una novedad. Sin React, para poder probarlo.

export type SeccionId = 'pendientes' | 'en_curso' | 'reservas';

export const SECCIONES: readonly SeccionId[] = ['pendientes', 'en_curso', 'reservas'];

const CLAVE = 'solicitudes.seccion_abierta';

// localStorage puede fallar o no existir (modo privado, datos bloqueados): la pantalla
// tiene que funcionar igual, solo que sin recordar la seccion.
function almacenamiento(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** La seccion que se dejo abierta la ultima vez, o null si ninguna / no hay dato valido. */
export function leerSeccionAbierta(): SeccionId | null {
  try {
    const valor = almacenamiento()?.getItem(CLAVE);
    return SECCIONES.includes(valor as SeccionId) ? (valor as SeccionId) : null;
  } catch {
    return null;
  }
}

export function guardarSeccionAbierta(seccion: SeccionId | null): void {
  try {
    const store = almacenamiento();
    if (!store) return;
    if (seccion) store.setItem(CLAVE, seccion);
    else store.removeItem(CLAVE);
  } catch {
    // sin almacenamiento: simplemente no se recuerda
  }
}

/** Pulsar la seccion abierta la cierra; pulsar otra cierra la anterior y abre esa (una a la vez). */
export function alternarSeccion(actual: SeccionId | null, pulsada: SeccionId): SeccionId | null {
  return actual === pulsada ? null : pulsada;
}

/**
 * true si la cantidad subio respecto de la anterior. La primera lectura (anterior null) nunca
 * cuenta como novedad: al abrir la pantalla las solicitudes que ya estaban no son "nuevas".
 */
export function huboAumento(anterior: number | null, actual: number): boolean {
  return anterior !== null && actual > anterior;
}
