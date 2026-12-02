// Horarios de la agenda, en hora local (Chile). El servidor es quien hace cumplir las reglas
// (ver reservas_logic.py en el backend); esto solo evita ofrecer opciones que se van a rechazar.
export const ATENCION = { desde: '06:30', hasta: '17:00' };
export const RECOGIDA = { desde: 6, hasta: 18 }; // de las 06:00 a las 18:00

const dos = (n: number) => String(n).padStart(2, '0');

export const HORAS_RECOGIDA = Array.from(
  { length: RECOGIDA.hasta - RECOGIDA.desde + 1 }, (_, i) => dos(RECOGIDA.desde + i),
);

const MINUTOS = Array.from({ length: 12 }, (_, i) => dos(i * 5));

/** A la ultima hora solo existe la hora en punto. */
export const minutosPara = (hora: string) => (Number(hora) === RECOGIDA.hasta ? ['00'] : MINUTOS);

export const aFechaLocal = (d: Date) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;

/** Se agenda para hoy o para mañana. */
export function diasAgenda(ahora = new Date()) {
  const manana = new Date(ahora);
  manana.setDate(manana.getDate() + 1);
  return { hoy: aFechaLocal(ahora), manana: aFechaLocal(manana) };
}

/** Propuesta inicial: dentro de 2 horas; si queda fuera del horario de recogidas, la primera hora posible. */
export function reservaInicial(ahora = new Date()) {
  const d = new Date(ahora.getTime() + 2 * 60 * 60 * 1000);
  d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  const minutosDelDia = d.getHours() * 60 + d.getMinutes();
  const { hoy, manana } = diasAgenda(ahora);
  if (aFechaLocal(d) !== hoy || minutosDelDia > RECOGIDA.hasta * 60) {
    return { fecha: manana, hora: dos(RECOGIDA.desde), min: '00' };
  }
  if (minutosDelDia < RECOGIDA.desde * 60) return { fecha: hoy, hora: dos(RECOGIDA.desde), min: '00' };
  return { fecha: hoy, hora: dos(d.getHours()), min: dos(d.getMinutes()) };
}
