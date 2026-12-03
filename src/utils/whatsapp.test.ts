import { describe, expect, it } from 'vitest';
import { enlaceWhatsApp, mensajeCuentaBloqueada, numeroWhatsApp } from './whatsapp';

describe('numeroWhatsApp', () => {
  it('completa el código de Chile en los celulares de 9 dígitos', () => {
    expect(numeroWhatsApp('912345678')).toBe('56912345678');
    expect(numeroWhatsApp(' 9 1234 5678 ')).toBe('56912345678');
  });

  it('respeta los números que ya traen código de país', () => {
    expect(numeroWhatsApp('+56 9 1234-5678')).toBe('56912345678');
    expect(numeroWhatsApp('56912345678')).toBe('56912345678');
    expect(numeroWhatsApp('+54 9 11 2345 6789')).toBe('5491123456789');
  });

  it('rechaza lo que no se puede usar en WhatsApp', () => {
    for (const valor of [null, undefined, '', '1234', '221234567', '+56 22 123 4567', '912345678 / 987654321', 'no tiene']) {
      expect(numeroWhatsApp(valor)).toBeNull();
    }
  });
});

describe('enlaceWhatsApp', () => {
  it('abre wa.me con el mensaje escrito', () => {
    const mensaje = mensajeCuentaBloqueada('Ana Soto');
    const url = new URL(enlaceWhatsApp('912345678', mensaje)!);

    expect(url.origin + url.pathname).toBe('https://wa.me/56912345678');
    expect(url.searchParams.get('text')).toBe(mensaje);
    expect(mensaje).toContain('Hola Ana Soto');
    expect(mensaje).toContain('fue bloqueada');
  });

  it('no arma enlace sin un teléfono válido', () => {
    expect(enlaceWhatsApp(null, 'hola')).toBeNull();
  });
});
