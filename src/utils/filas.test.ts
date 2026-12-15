import { describe, expect, it } from 'vitest';
import type { FilaBase } from '../types';
import { CUPOS_SALIDA, cuposDeSalida, separarFilas } from './filas';

const e = (id: number, estado: FilaBase['estado'], posicion: number): FilaBase => ({
  id_fila: id, movil: id, patente: `PAT${id}`, socio_nombre: `Socio ${id}`, posicion, estado,
  fecha_ingreso: '2026-12-15T12:00:00Z', fecha_llamado: null, fecha_salida: null,
});

describe('separarFilas', () => {
  it('separa la base de la salida y ordena cada una por su lugar', () => {
    const { base, salida } = separarFilas([e(1, 'EN_ESPERA', 2), e(2, 'LLAMADO', 2), e(3, 'EN_ESPERA', 1), e(4, 'LLAMADO', 1)]);
    expect(base.map(x => x.id_fila)).toEqual([3, 1]);
    expect(salida.map(x => x.id_fila)).toEqual([4, 2]);
  });

  it('ignora a quien ya salio', () => {
    const { base, salida } = separarFilas([e(1, 'RETIRADO', 1)]);
    expect(base).toEqual([]);
    expect(salida).toEqual([]);
  });
});

describe('cuposDeSalida', () => {
  it('siempre muestra 3 cupos, con los libres vacios', () => {
    const cupos = cuposDeSalida([e(1, 'LLAMADO', 1)]);
    expect(cupos).toHaveLength(CUPOS_SALIDA);
    expect(cupos.map(c => c?.id_fila ?? null)).toEqual([1, null, null]);
  });

  it('no esconde a nadie si por datos viejos hay mas de 3', () => {
    expect(cuposDeSalida([1, 2, 3, 4].map(n => e(n, 'LLAMADO', n)))).toHaveLength(4);
  });
});
