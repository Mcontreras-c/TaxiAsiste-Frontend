import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';

const login = vi.fn();
vi.mock('../store/authStore', () => ({
  useAuthStore: () => ({ login, isLoading: false, error: null, isAuthenticated: false, usuario: null }),
}));

afterEach(() => { cleanup(); login.mockClear(); localStorage.clear(); });

describe('ingreso', () => {
  it('no deja escribir caracteres inválidos y envía lo que se ve', async () => {
    render(<MemoryRouter><Login /></MemoryRouter>);
    const usuario = screen.getByLabelText('Usuario') as HTMLInputElement;
    const clave = screen.getByLabelText('Contraseña') as HTMLInputElement;

    fireEvent.change(usuario, { target: { value: "ad min';<x>=" } });
    fireEvent.change(clave, { target: { value: 'Cl4ve;<ok>' } });

    expect(usuario.value).toBe('adminx');
    expect(clave.value).toBe('Cl4veok');
    fireEvent.click(screen.getByRole('button', { name: /ingresar/i }));
    await waitFor(() => expect(login).toHaveBeenCalledWith('adminx', 'Cl4veok'));
  });

  async function ingresar(recordar: boolean) {
    render(<MemoryRouter><Login /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText('Usuario'), { target: { value: 'central' } });
    fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Cl4veok' } });
    const casilla = screen.getByRole('checkbox', { name: 'Recordarme' }) as HTMLInputElement;
    if (casilla.checked !== recordar) fireEvent.click(casilla);
    fireEvent.click(screen.getByRole('button', { name: /ingresar/i }));
    await waitFor(() => expect(login).toHaveBeenCalled());
    cleanup();
  }

  it('"Recordarme" deja escrito el usuario la próxima vez, nunca la contraseña', async () => {
    await ingresar(true);
    expect(JSON.stringify(localStorage)).not.toContain('Cl4veok');

    render(<MemoryRouter><Login /></MemoryRouter>);
    expect((screen.getByLabelText('Usuario') as HTMLInputElement).value).toBe('central');
    expect((screen.getByLabelText('Contraseña') as HTMLInputElement).value).toBe('');
  });

  it('al desmarcarlo se olvida el usuario', async () => {
    await ingresar(true);
    await ingresar(false);

    render(<MemoryRouter><Login /></MemoryRouter>);
    expect((screen.getByLabelText('Usuario') as HTMLInputElement).value).toBe('');
  });
});
