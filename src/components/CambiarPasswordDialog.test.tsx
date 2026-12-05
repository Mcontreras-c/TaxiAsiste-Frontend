import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CambiarPasswordDialog from './CambiarPasswordDialog';

const cambiarPassword = vi.fn().mockResolvedValue(undefined);
const logout = vi.fn();
vi.mock('../api/usuarios', () => ({ cambiarPassword: (...args: unknown[]) => cambiarPassword(...args) }));
vi.mock('../store/authStore', () => ({
  useAuthStore: (selector: (s: unknown) => unknown) => selector({ logout }),
}));

afterEach(() => { cleanup(); cambiarPassword.mockClear(); logout.mockClear(); });

describe('cambiar contraseña', () => {
  it('al guardar cierra la sesión y deja el aviso para la pantalla de ingreso', async () => {
    const cerrar = vi.fn();
    render(<CambiarPasswordDialog open onClose={cerrar} />);
    fireEvent.change(screen.getByLabelText('Contraseña actual'), { target: { value: 'Anterior123' } });
    fireEvent.change(screen.getByLabelText('Nueva contraseña'), { target: { value: 'Nueva12345' } });
    fireEvent.change(screen.getByLabelText('Repetir nueva contraseña'), { target: { value: 'Nueva12345' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(logout).toHaveBeenCalledWith(expect.stringContaining('Vuelve a ingresar')));
    expect(cerrar).toHaveBeenCalled();
  });
});
