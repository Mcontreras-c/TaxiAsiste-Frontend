import { useEffect, useRef, useState } from 'react';
import { huboAumento } from '../utils/panelSolicitudes';

/**
 * true durante `duracionMs` despues de que `cantidad` sube (por ejemplo, entra una solicitud
 * nueva), para resaltar el contador de una seccion que esta cerrada. La primera lectura y las
 * bajadas no cuentan. `cantidad` null/undefined = todavia no hay dato.
 */
export function useNovedad(cantidad: number | null | undefined, duracionMs = 6000): boolean {
  const previo = useRef<number | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [novedad, setNovedad] = useState(false);

  useEffect(() => {
    if (cantidad === null || cantidad === undefined) return;
    const aumento = huboAumento(previo.current, cantidad);
    previo.current = cantidad;
    if (!aumento) return;
    setNovedad(true);
    // El temporizador vive en una ref (no en el cleanup del efecto): si la cantidad cambia otra
    // vez antes de que termine, el aviso no se quedaria encendido para siempre.
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setNovedad(false), duracionMs);
  }, [cantidad, duracionMs]);

  useEffect(() => () => {
    if (temporizador.current) clearTimeout(temporizador.current);
  }, []);

  return novedad;
}
