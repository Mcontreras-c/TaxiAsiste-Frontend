import axios from 'axios';

// Texto que el backend devuelve en `detail` cuando rechaza una peticion; si no hay (sin red,
// error 500, etc.) se usa el mensaje de respaldo que se le pase.
export function detalleDeError(err: unknown, respaldo: string): string {
  if (axios.isAxiosError(err)) {
    const detalle = (err.response?.data as { detail?: unknown } | undefined)?.detail;
    if (typeof detalle === 'string' && detalle) return detalle;
  }
  return respaldo;
}
