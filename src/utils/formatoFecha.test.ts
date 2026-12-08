import { describe, expect, it } from 'vitest';
import { conInicialMayuscula, formatoDia, formatoFechaHora, formatoHora } from './formatoFecha';

describe('formatoDia', () => {
  it('muestra el mismo dia que llega, sin restar uno por la zona horaria', () => {
    expect(formatoDia('2026-12-08')).toBe('08-12-2026');
    expect(formatoDia('2026-01-01')).toBe('01-01-2026');
  });

  it('acepta formato largo', () => {
    expect(formatoDia('2026-12-08', { weekday: 'long', day: 'numeric', month: 'long' })).toMatch(/martes.*8 de diciembre/);
  });

  it('devuelve — si no es una fecha', () => {
    expect(formatoDia('')).toBe('—');
  });
});

describe('conInicialMayuscula', () => {
  it('solo cambia la primera letra', () => {
    expect(conInicialMayuscula('martes, 8 de diciembre de 2026')).toBe('Martes, 8 de diciembre de 2026');
    expect(conInicialMayuscula('')).toBe('');
  });
});

// Fechas locales (sin 'Z') para que el resultado no dependa de la zona horaria de quien corre el test.
describe('formatoHora', () => {
  it('muestra la tarde en 24 h', () => {
    expect(formatoHora(new Date(2026, 8, 25, 18, 30))).toBe('18:30');
  });

  it('muestra la manana con cero a la izquierda', () => {
    expect(formatoHora(new Date(2026, 8, 25, 7, 5))).toBe('07:05');
  });

  it('muestra la medianoche como 00:05, no 24:05', () => {
    expect(formatoHora(new Date(2026, 8, 25, 0, 5))).toBe('00:05');
  });

  it('nunca incluye a. m. / p. m.', () => {
    expect(formatoHora(new Date(2026, 8, 25, 22, 54))).not.toMatch(/[ap]\.?\s?m/i);
  });

  it('acepta un texto ISO', () => {
    expect(formatoHora(new Date(2026, 8, 25, 9, 15).toISOString())).toBe('09:15');
  });

  it('devuelve un guion si la fecha no es valida', () => {
    expect(formatoHora('no-es-fecha')).toBe('—');
  });
});

describe('formatoFechaHora', () => {
  it('une la fecha con la hora en 24 h', () => {
    const texto = formatoFechaHora(new Date(2026, 8, 25, 21, 40));
    expect(texto).toMatch(/, 21:40$/);
    expect(texto).not.toMatch(/[ap]\.?\s?m/i);
  });

  it('estilo medium tambien usa 24 h', () => {
    expect(formatoFechaHora(new Date(2026, 8, 25, 13, 0), 'medium')).toMatch(/, 13:00$/);
  });

  it('devuelve un guion si la fecha no es valida', () => {
    expect(formatoFechaHora('nada')).toBe('—');
  });
});
