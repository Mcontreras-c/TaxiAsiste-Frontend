import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Login from './Login';

const login = vi.fn();
vi.mock('../store/authStore', () => ({
  useAuthStore: () => ({ login, isLoading: false, error: null, isAuthenticated: false, usuario: null }),
}));

afterEach(() => { cleanup(); login.mockClear(); });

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
});
