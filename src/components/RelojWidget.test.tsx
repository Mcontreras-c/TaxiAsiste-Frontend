import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import RelojWidget from './RelojWidget';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 11, 15, 14, 32, 10));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('RelojWidget', () => {
  it('muestra solo hora y minuto, en 24 h', () => {
    render(<RelojWidget />);

    expect(screen.getByText('14:32')).toBeTruthy();
    expect(screen.queryByText(/p\. m\./i)).toBeNull();
  });

  it('muestra solo la hora: sin icono ni texto de acompañamiento', () => {
    const { container } = render(<RelojWidget />);

    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByLabelText('Hora actual').textContent).toBe('14:32');
  });

  it('se actualiza solo al pasar el minuto', async () => {
    render(<RelojWidget />);

    // 14:32:10 -> a los 49 s sigue siendo 14:32; a los 50 s pasa a 14:33.
    await act(async () => { await vi.advanceTimersByTimeAsync(49_000); });
    expect(screen.getByText('14:32')).toBeTruthy();

    await act(async () => { await vi.advanceTimersByTimeAsync(1_000); });
    expect(screen.getByText('14:33')).toBeTruthy();
  });

  it('a medianoche muestra 00:05 y no 24:05', () => {
    vi.setSystemTime(new Date(2026, 11, 16, 0, 5, 0));
    render(<RelojWidget />);

    expect(screen.getByText('00:05')).toBeTruthy();
  });

  it('deja de contar al salir de la pantalla', () => {
    const limpiar = vi.spyOn(globalThis, 'clearInterval');
    const { unmount } = render(<RelojWidget />);

    unmount();

    expect(limpiar).toHaveBeenCalled();
  });
});
