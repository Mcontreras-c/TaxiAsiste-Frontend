import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  alternarSeccion, guardarSeccionAbierta, huboAumento, leerSeccionAbierta,
} from './panelSolicitudes';

beforeEach(() => localStorage.clear());

describe('alternarSeccion', () => {
  it('abre la seccion pulsada si no habia ninguna', () => {
    expect(alternarSeccion(null, 'pendientes')).toBe('pendientes');
  });

  it('pulsar la abierta la cierra', () => {
    expect(alternarSeccion('reservas', 'reservas')).toBeNull();
  });

  it('pulsar otra cierra la anterior y abre esa (una a la vez)', () => {
    expect(alternarSeccion('pendientes', 'en_curso')).toBe('en_curso');
  });
});

describe('huboAumento', () => {
  it('la primera lectura no es novedad', () => {
    expect(huboAumento(null, 5)).toBe(false);
  });

  it('es novedad solo si la cantidad sube', () => {
    expect(huboAumento(2, 3)).toBe(true);
    expect(huboAumento(3, 3)).toBe(false);
    expect(huboAumento(3, 1)).toBe(false);
  });

  it('pasar de 0 a 1 cuenta como novedad', () => {
    expect(huboAumento(0, 1)).toBe(true);
  });
});

describe('seccion abierta recordada', () => {
  it('sin nada guardado no hay seccion abierta', () => {
    expect(leerSeccionAbierta()).toBeNull();
  });

  it('guarda y recupera la seccion', () => {
    guardarSeccionAbierta('en_curso');
    expect(leerSeccionAbierta()).toBe('en_curso');
  });

  it('guardar null borra el recuerdo', () => {
    guardarSeccionAbierta('reservas');
    guardarSeccionAbierta(null);
    expect(leerSeccionAbierta()).toBeNull();
  });

  it('ignora un valor guardado que no corresponde a una seccion', () => {
    localStorage.setItem('solicitudes.seccion_abierta', 'cualquier-cosa');
    expect(leerSeccionAbierta()).toBeNull();
  });

  it('si el almacenamiento falla no rompe la pantalla', () => {
    const lanzar = () => { throw new Error('bloqueado'); };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(lanzar);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(lanzar);
    expect(leerSeccionAbierta()).toBeNull();
    expect(() => guardarSeccionAbierta('pendientes')).not.toThrow();
    vi.restoreAllMocks();
  });
});
