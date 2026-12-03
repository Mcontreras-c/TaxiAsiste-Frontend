import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AvisoBloqueoDialog from './AvisoBloqueoDialog';

afterEach(cleanup);

describe('AvisoBloqueoDialog', () => {
  it('ofrece abrir WhatsApp con el mensaje escrito, en otra pestaña', () => {
    render(<AvisoBloqueoDialog persona={{ nombre: 'Ana Soto', telefono: '912345678' }} onClose={vi.fn()} />);

    const enlace = screen.getByRole('link', { name: /avisar por whatsapp/i });
    expect(enlace.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/56912345678\?text=Hola%20Ana%20Soto/);
    expect(enlace.getAttribute('target')).toBe('_blank');
  });

  it('sin teléfono explica por qué no se puede avisar', () => {
    render(<AvisoBloqueoDialog persona={{ nombre: 'Ana Soto', telefono: null }} onClose={vi.fn()} />);

    expect(screen.queryByRole('link', { name: /avisar por whatsapp/i })).toBeNull();
    expect(screen.getByText(/no tiene teléfono registrado/i)).toBeTruthy();
  });
});
