import { afterEach, describe, expect, it, vi } from 'vitest';
import axios from 'axios';
import { getClimaSantiago } from './clima';

vi.mock('axios', () => ({ default: { get: vi.fn() } }));
const get = vi.mocked(axios.get);

afterEach(() => get.mockReset());

// Open-Meteo: "current" trae la hora cada 15 min y "hourly" va en punto.
const respuesta = (horaActual: string) => ({
  data: {
    current: { time: horaActual, temperature_2m: 18.6, weather_code: 2 },
    hourly: {
      time: ['2026-12-16T00:00', '2026-12-16T01:00', '2026-12-16T02:00', '2026-12-16T03:00', '2026-12-16T04:00'],
      temperature_2m: [15.2, 14.8, 14.4, 14.1, 13.9],
      weather_code: [0, 0, 1, 3, 61],
    },
  },
});

describe('getClimaSantiago', () => {
  it('toma las proximas horas aunque la hora actual caiga entre dos horas en punto', async () => {
    get.mockResolvedValue(respuesta('2026-12-16T01:45'));

    const clima = await getClimaSantiago();

    expect(clima.temperatura).toBe(19);
    expect(clima.proximasHoras.map(h => h.hora)).toEqual(['02:00', '03:00', '04:00']);
    expect(clima.proximasHoras.map(h => h.temperatura)).toEqual([14, 14, 14]);
  });

  it('funciona igual cuando la hora actual es justo en punto', async () => {
    get.mockResolvedValue(respuesta('2026-12-16T01:00'));

    const clima = await getClimaSantiago();

    expect(clima.proximasHoras.map(h => h.hora)).toEqual(['02:00', '03:00', '04:00']);
  });

  it('al final del dia entrega solo las horas que quedan', async () => {
    get.mockResolvedValue(respuesta('2026-12-16T03:15'));

    const clima = await getClimaSantiago();

    expect(clima.proximasHoras.map(h => h.hora)).toEqual(['04:00']);
  });
});
