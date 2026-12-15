// Horarios de la agenda, en hora local (Chile). El servidor es quien hace cumplir las reglas
// (ver reservas_logic.py en el backend); esto solo evita ofrecer opciones que se van a rechazar.
const dos = (n: number) => String(n).padStart(2, '0');

/** Se agenda a cualquier hora del día. */
export const HORAS_RECOGIDA = Array.from({ length: 24 }, (_, i) => dos(i));

export const MINUTOS = Array.from({ length: 12 }, (_, i) => dos(i * 5));

export const aFechaLocal = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;

/** Se agenda para hoy o para mañana. */
export function diasAgenda(ahora = new Date()) {
  const manana = new Date(ahora);
  manana.setDate(manana.getDate() + 1);
  return { hoy: aFechaLocal(ahora), manana: aFechaLocal(manana) };
}

/** Propuesta inicial: dentro de 2 horas. */
export function reservaInicial(ahora = new Date()) {
  const d = new Date(ahora.getTime() + 2 * 60 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  return { fecha: aFechaLocal(d), hora: dos(d.getHours()), min: dos(d.getMinutes()) };
}
