import type { FilaBase } from '../types';

/** Cupos de la salida del hospital (el servidor no deja llamar a mas). */
export const CUPOS_SALIDA = 3;

/**
 * Separa las dos filas. El servidor ya entrega `posicion` como el lugar real de cada una, sin huecos:
 * en la base cuenta desde 1 por orden de llegada y en la salida desde 1 por orden de llegada a la salida.
 */
export function separarFilas(fila: FilaBase[]) {
  const porLugar = (a: FilaBase, b: FilaBase) => a.posicion - b.posicion;
  return {
    base: fila.filter(e => e.estado === 'EN_ESPERA').sort(porLugar),
    salida: fila.filter(e => e.estado === 'LLAMADO').sort(porLugar),
  };
}

/** Los cupos de la salida, en orden; `null` es un cupo libre. */
export function cuposDeSalida(salida: FilaBase[]): (FilaBase | null)[] {
  return Array.from({ length: Math.max(CUPOS_SALIDA, salida.length) }, (_, i) => salida[i] ?? null);
}
