import axios from 'axios';

// Aplana los errores de DRF (campos y campos anidados) al primer mensaje legible.
function primerMensaje(valor: unknown): string | null {
  if (typeof valor === 'string') return valor || null;
  const hijos = Array.isArray(valor) ? valor : valor && typeof valor === 'object' ? Object.values(valor) : [];
  for (const hijo of hijos) {
    const encontrado = primerMensaje(hijo);
    if (encontrado) return encontrado;
  }
  return null;
}

// Texto que el backend devuelve al rechazar una peticion: `detail`, o el primer error de un campo
// (reglas de campos). Si no hay (sin red, error 500, etc.) se usa el mensaje de respaldo.
export function detalleDeError(err: unknown, respaldo: string): string {
  if (!axios.isAxiosError(err)) return respaldo;
  const { status, data } = err.response ?? {};
  const detalle = (data as { detail?: unknown } | undefined)?.detail;
  if (status === 429) {
    // El aviso del ingreso ya viene en español; el del limite general de la API no.
    return typeof detalle === 'string' && !detalle.startsWith('Request was') ? detalle
      : 'Demasiadas solicitudes seguidas. Espera un momento.';
  }
  if (typeof detalle === 'string' && detalle) return detalle;
  if (status === 400 && data && typeof data === 'object') return primerMensaje(data) ?? respaldo;
  return respaldo;
}
