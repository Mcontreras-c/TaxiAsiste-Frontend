import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import EditarPasajeroDialog from './EditarPasajeroDialog';
import { editarPasajero } from '../api/solicitudes';
import type { Pasajero } from '../types';

vi.mock('../api/solicitudes', () => ({ editarPasajero: vi.fn() }));

const pasajero = {
  id_pasajero: 7, rut: '11111111-1', nombre: 'Rosa', apellido: 'Fuentes',
  telefono: '956781234', direccion_frecuente: 'Calle Uno 10',
} as Pasajero;

const campo = (etiqueta: RegExp) => screen.getByLabelText(etiqueta) as HTMLInputElement;

// Con llaves: si beforeEach devolviera el mock, Vitest lo ejecutaria como limpieza.
beforeEach(() => { vi.mocked(editarPasajero).mockResolvedValue(pasajero); });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('EditarPasajeroDialog', () => {
  it('al registrar una solicitud solo muestra y envia contacto y domicilio', async () => {
    render(<EditarPasajeroDialog pasajero={pasajero} onClose={() => {}} onGuardado={() => {}} />);

    expect(screen.queryByLabelText(/^Nombre/)).toBeNull();
    expect(screen.queryByLabelText(/^Apellido/)).toBeNull();
    expect(screen.getAllByRole('textbox')).toHaveLength(2);
    expect(campo(/Teléfono/).disabled).toBe(false);
    expect(campo(/Domicilio/).disabled).toBe(false);
    expect(screen.getByText(/Rosa Fuentes · RUT 11111111-1/)).toBeTruthy();

    fireEvent.change(campo(/Teléfono/), { target: { value: '900000000' } });
    fireEvent.change(campo(/Domicilio/), { target: { value: 'Calle Dos 20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(editarPasajero).toHaveBeenCalledTimes(1));
    expect(editarPasajero).toHaveBeenCalledWith(7, { telefono: '+56900000000', direccion_frecuente: 'Calle Dos 20' });
  });

  it('acepta un telefono fijo de Santiago y lo envia con +562', async () => {
    render(<EditarPasajeroDialog pasajero={pasajero} onClose={() => {}} onGuardado={() => {}} />);

    expect(campo(/Teléfono/).value).toBe('+56956781234');
    fireEvent.change(campo(/Teléfono/), { target: { value: '+56 2 2123 4567' } });
    expect(campo(/Teléfono/).value).toBe('+56221234567');
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(editarPasajero).toHaveBeenCalledTimes(1));
    expect(editarPasajero).toHaveBeenCalledWith(7, { telefono: '+56221234567', direccion_frecuente: 'Calle Uno 10' });
  });

  it('un telefono a medio escribir no se envia y explica las dos formas validas', () => {
    render(<EditarPasajeroDialog pasajero={pasajero} onClose={() => {}} onGuardado={() => {}} />);

    fireEvent.change(campo(/Teléfono/), { target: { value: '+562212' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(editarPasajero).not.toHaveBeenCalled();
    expect(screen.getAllByText(/fijo de Santiago \(\+562/).length).toBeGreaterThan(0);
  });

  it('en Clientes (permitirNombre) deja cambiar y envia todos los datos', async () => {
    render(<EditarPasajeroDialog pasajero={pasajero} onClose={() => {}} onGuardado={() => {}} permitirNombre />);

    expect(campo(/^Nombre/).disabled).toBe(false);
    expect(campo(/^Apellido/).disabled).toBe(false);

    fireEvent.change(campo(/^Nombre/), { target: { value: 'Rosa María' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(editarPasajero).toHaveBeenCalledTimes(1));
    expect(editarPasajero).toHaveBeenCalledWith(7, {
      nombre: 'Rosa María', apellido: 'Fuentes', telefono: '+56956781234', direccion_frecuente: 'Calle Uno 10',
    });
  });
});
