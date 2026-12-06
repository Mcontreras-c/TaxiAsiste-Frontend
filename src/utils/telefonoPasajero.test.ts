import { describe, expect, it } from 'vitest';
import {
  ERROR_TELEFONO_PASAJERO, limpiarTelefonoPasajero, telefonoPasajeroInicial, telefonoPasajeroParaEnviar,
  telefonoPasajeroValido,
} from './campos';

describe('limpiarTelefonoPasajero (celular +569 o fijo de Santiago +562)', () => {
  it('siempre parte con +56 y no deja borrar el prefijo', () => {
    expect(limpiarTelefonoPasajero('+56')).toBe('+56');
    expect(limpiarTelefonoPasajero('+5')).toBe('+56');
    expect(limpiarTelefonoPasajero('+')).toBe('+56');
    expect(limpiarTelefonoPasajero('')).toBe('');
  });

  it('el primer dígito solo puede ser 9 (celular) o 2 (fijo de Santiago)', () => {
    expect(limpiarTelefonoPasajero('+569')).toBe('+569');
    expect(limpiarTelefonoPasajero('+562')).toBe('+562');
    expect(limpiarTelefonoPasajero('+563')).toBe('+56');
    expect(limpiarTelefonoPasajero('+565')).toBe('+56');
    expect(limpiarTelefonoPasajero('+560')).toBe('+56');
    expect(limpiarTelefonoPasajero('+561')).toBe('+56');
  });

  it('admite hasta 9 dígitos después del +56 y solo números', () => {
    expect(limpiarTelefonoPasajero('+56221234567')).toBe('+56221234567');
    expect(limpiarTelefonoPasajero('+562212345678899')).toBe('+56221234567');
    expect(limpiarTelefonoPasajero('+56912345678')).toBe('+56912345678');
    expect(limpiarTelefonoPasajero('+562a2<1>2')).toBe('+562212');
  });

  it('al pegar un número completo no duplica el 56 ni deja los separadores', () => {
    expect(limpiarTelefonoPasajero('+56 2 2123 4567')).toBe('+56221234567');
    expect(limpiarTelefonoPasajero('56 9 8765 4321')).toBe('+56987654321');
    expect(limpiarTelefonoPasajero('987654321')).toBe('+56987654321');
    expect(limpiarTelefonoPasajero('(2) 2123-4567')).toBe('+56221234567');
    // Pegado al final del +56 que ya está en el campo.
    expect(limpiarTelefonoPasajero('+56+56 9 8765 4321')).toBe('+56987654321');
    expect(limpiarTelefonoPasajero('+5656987654321')).toBe('+56987654321');
  });

  it('un número con otro primer dígito (otra región, sin código) queda en blanco', () => {
    expect(limpiarTelefonoPasajero('322123456')).toBe('+56');
    expect(limpiarTelefonoPasajero('+56 32 2123 456')).toBe('+56');
  });
});

describe('telefonoPasajeroInicial / Valido / ParaEnviar', () => {
  it('lleva al formato +56… un teléfono guardado, celular o fijo de Santiago', () => {
    expect(telefonoPasajeroInicial('956781234')).toBe('+56956781234');
    expect(telefonoPasajeroInicial('+56956781234')).toBe('+56956781234');
    expect(telefonoPasajeroInicial('221234567')).toBe('+56221234567');
    expect(telefonoPasajeroInicial('+56 2 2123 4567')).toBe('+56221234567');
    expect(telefonoPasajeroInicial(null)).toBe('');
    expect(telefonoPasajeroInicial(undefined)).toBe('');
  });

  it('no inventa un formato para lo que no reconoce', () => {
    expect(telefonoPasajeroInicial('322123456')).toBe('322123456');
  });

  it('vacío o solo +56 es válido (el teléfono es opcional); incompleto no', () => {
    expect(telefonoPasajeroValido('')).toBe(true);
    expect(telefonoPasajeroValido('+56')).toBe(true);
    expect(telefonoPasajeroValido('+56221234567')).toBe(true);
    expect(telefonoPasajeroValido('+56912345678')).toBe(true);
    expect(telefonoPasajeroValido('+569')).toBe(false);
    expect(telefonoPasajeroValido('+562')).toBe(false);
    expect(telefonoPasajeroValido('+5622123456')).toBe(false);
    expect(telefonoPasajeroValido('+562212345678')).toBe(false);
  });

  it('rechaza otras regiones y números que no empiezan con 9 ni 2', () => {
    expect(telefonoPasajeroValido('+56322123456')).toBe(false);
    expect(telefonoPasajeroValido('+56512345678')).toBe(false);
    expect(telefonoPasajeroValido('+56012345678')).toBe(false);
  });

  it('manda null cuando solo está el prefijo', () => {
    expect(telefonoPasajeroParaEnviar('+56')).toBeNull();
    expect(telefonoPasajeroParaEnviar('')).toBeNull();
    expect(telefonoPasajeroParaEnviar('+56221234567')).toBe('+56221234567');
  });

  it('el aviso explica las dos formas válidas', () => {
    expect(ERROR_TELEFONO_PASAJERO).toContain('+569');
    expect(ERROR_TELEFONO_PASAJERO).toContain('+562');
  });
});
