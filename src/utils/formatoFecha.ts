// Formato unico de fecha y hora para todo el panel: horas siempre en 24 h
// (18:30, nunca "6:30 p. m."). Usar estas funciones en vez de toLocale*String
// sueltos, asi el formato se cambia en un solo lugar.
//
// hourCycle 'h23' (y no hour12: false): con hour12: false algunos motores
// muestran la medianoche como "24:05".

type Fecha = string | number | Date;

const FORMATO_HORA = new Intl.DateTimeFormat('es-CL', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const aFecha = (valor: Fecha): Date => (valor instanceof Date ? valor : new Date(valor));

const esValida = (fecha: Date) => !Number.isNaN(fecha.getTime());

/** Hora en 24 h: "18:30". Devuelve "—" si la fecha no es valida. */
export function formatoHora(valor: Fecha): string {
  const fecha = aFecha(valor);
  return esValida(fecha) ? FORMATO_HORA.format(fecha) : '—';
}

/**
 * Fecha y hora: "25-09-26, 18:30" (estilo 'short', el defecto) o
 * "25 sept 2026, 18:30" (estilo 'medium'). Devuelve "—" si no es valida.
 */
export function formatoFechaHora(valor: Fecha, estilo: 'short' | 'medium' = 'short'): string {
  const fecha = aFecha(valor);
  if (!esValida(fecha)) return '—';
  const dia = new Intl.DateTimeFormat('es-CL', { dateStyle: estilo }).format(fecha);
  return `${dia}, ${FORMATO_HORA.format(fecha)}`;
}

const SOLO_DIA = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Fecha sin hora ("2026-12-08": ingreso, pago, movimiento de caja). Con new Date(texto) se leeria
 * como medianoche UTC, que en Chile es el dia anterior; aqui se lee como ese dia en hora local.
 * Devuelve "—" si no es valida.
 */
export function formatoDia(valor: string, opciones?: Intl.DateTimeFormatOptions): string {
  const partes = SOLO_DIA.exec(valor);
  const fecha = partes ? new Date(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3])) : new Date(valor);
  return esValida(fecha) ? fecha.toLocaleDateString('es-CL', opciones) : '—';
}

/** "Lunes, 7 de diciembre": solo la primera letra. CSS capitalize dejaba "7 De Diciembre". */
export const conInicialMayuscula = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);
