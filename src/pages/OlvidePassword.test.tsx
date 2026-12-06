import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import OlvidePassword from './OlvidePassword';

const olvidePassword = vi.fn();
const restablecerPassword = vi.fn();
vi.mock('../api/usuarios', () => ({
  olvidePassword: (...args: unknown[]) => olvidePassword(...args),
  restablecerPassword: (...args: unknown[]) => restablecerPassword(...args),
}));

afterEach(() => { cleanup(); olvidePassword.mockReset(); restablecerPassword.mockReset(); });

const MENSAJE = 'Si la casilla de correo existe, te llegará un correo con un código para crear una contraseña nueva.';

function abrir() {
  render(<MemoryRouter><OlvidePassword /></MemoryRouter>);
}
const campo = (nombre: RegExp) => screen.getByLabelText(nombre) as HTMLInputElement;
const escribir = (nombre: RegExp, valor: string) => fireEvent.change(campo(nombre), { target: { value: valor } });

async function pedirCodigo() {
  olvidePassword.mockResolvedValue({ detail: MENSAJE });
  escribir(/^Correo/, 'olvidadiza@example.cl');
  fireEvent.click(screen.getByRole('button', { name: /enviar código/i }));
  await screen.findByText(MENSAJE);
}

describe('olvidé mi contraseña', () => {
  it('primero pide el código al correo y no pide ninguna contraseña todavía', async () => {
    abrir();
    expect(screen.queryByLabelText(/contraseña/i)).toBeNull();

    await pedirCodigo();

    expect(olvidePassword).toHaveBeenCalledWith('olvidadiza@example.cl');
    expect(campo(/^Código/)).toBeTruthy();
    expect(campo(/^Nueva contraseña/)).toBeTruthy();
  });

  it('no manda nada si el correo no es válido', () => {
    abrir();
    escribir(/^Correo/, 'sin-arroba');
    fireEvent.click(screen.getByRole('button', { name: /enviar código/i }));

    expect(olvidePassword).not.toHaveBeenCalled();
    expect(screen.getByText('Ingresa un correo válido.')).toBeTruthy();
  });

  it('muestra el aviso del servidor si pidió el código demasiadas veces', async () => {
    olvidePassword.mockRejectedValue(Object.assign(new Error('429'), {
      isAxiosError: true, response: { status: 429, data: { detail: 'Demasiadas solicitudes seguidas. Espera un momento.' } },
    }));
    abrir();
    escribir(/^Correo/, 'olvidadiza@example.cl');
    fireEvent.click(screen.getByRole('button', { name: /enviar código/i }));

    expect(await screen.findByText('Demasiadas solicitudes seguidas. Espera un momento.')).toBeTruthy();
  });

  it('el código se escribe en mayúsculas, con guion y sin caracteres inválidos', async () => {
    abrir();
    fireEvent.click(screen.getByText('Ya tengo un código'));

    escribir(/^Código/, "ab0cd'-2x3 45;<");

    expect(campo(/^Código/).value).toBe('ABCD-2X34');

    // Un código pegado con separadores no se corta antes de limpiarlo: el campo no limita el largo por su cuenta.
    escribir(/^Código/, 'ttae - zs6a');
    expect(campo(/^Código/).value).toBe('TTAE-ZS6A');
    expect(campo(/^Código/).hasAttribute('maxlength')).toBe(false);
  });

  it('cambia la contraseña con el código y avisa que ya puede ingresar', async () => {
    abrir();
    await pedirCodigo();
    restablecerPassword.mockResolvedValue({ detail: 'ok' });

    escribir(/^Código/, 'abcd2345');
    escribir(/^Nueva contraseña/, 'ClaveNueva9');
    escribir(/^Repetir nueva contraseña/, 'ClaveNueva9');
    fireEvent.click(screen.getByRole('button', { name: /cambiar contraseña/i }));

    await waitFor(() => expect(restablecerPassword).toHaveBeenCalledWith('olvidadiza@example.cl', 'ABCD-2345', 'ClaveNueva9'));
    expect(await screen.findByText('Contraseña actualizada. Ya puedes ingresar con la nueva.')).toBeTruthy();
    expect(screen.getByRole('link', { name: /ir a iniciar sesión/i })).toBeTruthy();
  });

  it('valida antes de enviar: código incompleto, clave débil y claves distintas', async () => {
    abrir();
    await pedirCodigo();
    const enviar = () => fireEvent.click(screen.getByRole('button', { name: /cambiar contraseña/i }));

    escribir(/^Código/, 'ABCD');
    enviar();
    expect(screen.getByText(/El código tiene 8 caracteres/)).toBeTruthy();

    escribir(/^Código/, 'ABCD2345');
    escribir(/^Nueva contraseña/, 'corta1');
    enviar();
    expect(screen.getByText(/al menos 8 caracteres/)).toBeTruthy();

    escribir(/^Nueva contraseña/, 'ClaveNueva9');
    escribir(/^Repetir nueva contraseña/, 'OtraClave99');
    enviar();
    expect(screen.getByText('La nueva contraseña no coincide en ambos campos.')).toBeTruthy();

    expect(restablecerPassword).not.toHaveBeenCalled();
  });

  it('muestra el error del servidor cuando el código es incorrecto y deja reintentar', async () => {
    abrir();
    await pedirCodigo();
    restablecerPassword.mockRejectedValue(Object.assign(new Error('400'), {
      isAxiosError: true, response: { status: 400, data: { detail: 'El código es incorrecto o ya venció.' } },
    }));

    escribir(/^Código/, 'ZZZZ2345');
    escribir(/^Nueva contraseña/, 'ClaveNueva9');
    escribir(/^Repetir nueva contraseña/, 'ClaveNueva9');
    fireEvent.click(screen.getByRole('button', { name: /cambiar contraseña/i }));

    expect(await screen.findByText('El código es incorrecto o ya venció.')).toBeTruthy();
    expect(campo(/^Nueva contraseña/).value).toBe('ClaveNueva9'); // no pierde lo escrito
  });

  it('no deja escribir caracteres inválidos en las contraseñas', async () => {
    abrir();
    await pedirCodigo();

    escribir(/^Nueva contraseña/, "Cl4ve ';<ok>");

    expect(campo(/^Nueva contraseña/).value).toBe('Cl4veok');
  });
});
