import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ClimaWidget from './ClimaWidget';
import { getClimaSantiago } from '../api/clima';

vi.mock('../api/clima', async importOriginal => ({
  ...(await importOriginal<typeof import('../api/clima')>()),
  getClimaSantiago: vi.fn(),
}));

const CLIMA = {
  temperatura: 21,
  codigo: 0,
  proximasHoras: [{ hora: '15:00', temperatura: 22, codigo: 0 }],
};

beforeEach(() => {
  vi.mocked(getClimaSantiago).mockReset();
});

afterEach(cleanup);

describe('ClimaWidget compacto', () => {
  it('muestra la temperatura y el estado en una sola linea', async () => {
    vi.mocked(getClimaSantiago).mockResolvedValue(CLIMA);
    render(<ClimaWidget compacto />);

    expect(await screen.findByText('21°C')).toBeTruthy();
    expect(screen.getByText('Despejado')).toBeTruthy();
    // El detalle (ciudad y proximas horas) no ocupa lugar hasta pasar el mouse.
    expect(screen.queryByText('15:00')).toBeNull();
  });

  it('las proximas horas salen al pasar el mouse', async () => {
    vi.mocked(getClimaSantiago).mockResolvedValue(CLIMA);
    render(<ClimaWidget compacto />);
    await screen.findByText('21°C');

    fireEvent.mouseOver(screen.getByLabelText('Clima en Santiago'));

    expect(await screen.findByText('15:00')).toBeTruthy();
    expect(screen.getByText('22°')).toBeTruthy();
    expect(screen.getByText('Santiago, CL')).toBeTruthy();
  });

  it('sin conexion avisa que el clima no esta disponible', async () => {
    vi.mocked(getClimaSantiago).mockRejectedValue(new Error('sin red'));
    render(<ClimaWidget compacto />);

    expect(await screen.findByText('Clima no disponible')).toBeTruthy();
  });
});

describe('ClimaWidget completo', () => {
  it('sigue mostrando la ciudad y las proximas horas a la vista', async () => {
    vi.mocked(getClimaSantiago).mockResolvedValue(CLIMA);
    render(<ClimaWidget oscuro />);

    expect(await screen.findByText('21°C')).toBeTruthy();
    expect(screen.getByText('Santiago, CL')).toBeTruthy();
    expect(screen.getByText('15:00')).toBeTruthy();
  });
});
