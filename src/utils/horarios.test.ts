import { describe, expect, it } from 'vitest';
import { diasAgenda, HORAS_RECOGIDA, MINUTOS, reservaInicial } from './horarios';

const dic = (dia: number, hora: number, min = 0) => new Date(2026, 11, dia, hora, min);

describe('horarios de la agenda', () => {
  it('ofrece recogidas a cualquier hora', () => {
    expect(HORAS_RECOGIDA).toHaveLength(24);
    expect(HORAS_RECOGIDA[0]).toBe('00');
    expect(HORAS_RECOGIDA.at(-1)).toBe('23');
    expect(MINUTOS).toHaveLength(12);
  });

  it('solo hoy y mañana, tambien al cambiar de mes', () => {
    expect(diasAgenda(new Date(2026, 11, 31, 10))).toEqual({ hoy: '2026-12-31', manana: '2027-01-01' });
  });

  it('propone dentro de 2 horas', () => {
    expect(reservaInicial(dic(2, 10, 12))).toEqual({ fecha: '2026-12-02', hora: '12', min: '15' });
  });

  it('tambien propone de madrugada o de noche', () => {
    expect(reservaInicial(dic(2, 2))).toEqual({ fecha: '2026-12-02', hora: '04', min: '00' });
    expect(reservaInicial(dic(2, 19, 30))).toEqual({ fecha: '2026-12-02', hora: '21', min: '30' });
  });

  it('si en 2 horas ya es otro dia, propone mañana', () => {
    expect(reservaInicial(dic(2, 23, 30))).toEqual({ fecha: '2026-12-03', hora: '01', min: '30' });
  });
});
