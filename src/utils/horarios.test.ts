import { describe, expect, it } from 'vitest';
import { diasAgenda, HORAS_RECOGIDA, minutosPara, reservaInicial } from './horarios';

const dic = (dia: number, hora: number, min = 0) => new Date(2026, 11, dia, hora, min);

describe('horarios de la agenda', () => {
  it('ofrece recogidas de las 06 a las 18', () => {
    expect(HORAS_RECOGIDA[0]).toBe('06');
    expect(HORAS_RECOGIDA.at(-1)).toBe('18');
  });

  it('a las 18 solo permite la hora en punto', () => {
    expect(minutosPara('18')).toEqual(['00']);
    expect(minutosPara('17')).toHaveLength(12);
  });

  it('solo hoy y mañana, tambien al cambiar de mes', () => {
    expect(diasAgenda(new Date(2026, 11, 31, 10))).toEqual({ hoy: '2026-12-31', manana: '2027-01-01' });
  });

  it('propone dentro de 2 horas', () => {
    expect(reservaInicial(dic(2, 10, 12))).toEqual({ fecha: '2026-12-02', hora: '12', min: '15' });
  });

  it('muy temprano propone las 06:00 de hoy', () => {
    expect(reservaInicial(dic(2, 2))).toEqual({ fecha: '2026-12-02', hora: '06', min: '00' });
  });

  it('si ya no queda horario hoy, propone mañana a las 06:00', () => {
    expect(reservaInicial(dic(2, 16, 30))).toEqual({ fecha: '2026-12-03', hora: '06', min: '00' });
    expect(reservaInicial(dic(2, 23, 30))).toEqual({ fecha: '2026-12-03', hora: '06', min: '00' });
  });
});
