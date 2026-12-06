import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { CampoRut, CampoTelefono } from './campos';

afterEach(() => { cleanup(); enviado = ''; });

// Guarda lo que recibiria el servidor mientras se usa el campo.
let enviado = '';
function Prueba({ Campo, inicial = '' }: { Campo: typeof CampoRut; inicial?: string }) {
  const [valor, setValor] = useState(inicial);
  return <Campo label="Dato" value={valor} onChange={v => { enviado = v; setValor(v); }} />;
}
const campo = () => screen.getByLabelText('Dato') as HTMLInputElement;
const escribir = (value: string) => fireEvent.change(campo(), { target: { value } });

describe('CampoRut', () => {
  it('muestra el guion pero entrega el RUT sin él', () => {
    render(<Prueba Campo={CampoRut} />);
    fireEvent.focus(campo());
    escribir('9123456');
    expect(campo().value).toBe('9123456-');
    escribir('9123456-7');
    expect(campo().value).toBe('9123456-7');
    expect(enviado).toBe('91234567');
  });

  it('al borrar el guion automático se borra el número anterior', () => {
    render(<Prueba Campo={CampoRut} inicial="9123456" />);
    fireEvent.focus(campo());
    expect(campo().value).toBe('9123456-');
    escribir('9123456');
    expect(enviado).toBe('912345');
  });

  it('avisa si el dígito verificador no coincide', () => {
    render(<Prueba Campo={CampoRut} inicial="123456789" />);
    expect(screen.getByText(/RUT inválido/)).toBeTruthy();
  });
});

// Teléfono de un pasajero: celular (+569) o fijo de Santiago (+562).
const CampoTelefonoPasajero = (props: React.ComponentProps<typeof CampoRut>) => <CampoTelefono {...props} permiteFijo />;

describe('CampoTelefono de un pasajero (permiteFijo)', () => {
  it('parte con +56 y deja escribir un fijo de Santiago o un celular', () => {
    render(<Prueba Campo={CampoTelefonoPasajero} />);
    expect(campo().value).toBe('+56');
    escribir('+5622123');
    expect(campo().value).toBe('+5622123');
    escribir('+569876');
    expect(campo().value).toBe('+569876');
    expect(enviado).toBe('+569876');
  });

  it('no deja escribir otro primer dígito', () => {
    render(<Prueba Campo={CampoTelefonoPasajero} />);
    escribir('+563');
    expect(campo().value).toBe('+56');
    escribir('+560');
    expect(campo().value).toBe('+56');
  });

  it('limita a 8 dígitos después del 2 o del 9 y limpia lo pegado', () => {
    render(<Prueba Campo={CampoTelefonoPasajero} />);
    escribir('+562212345678899');
    expect(campo().value).toBe('+56221234567');
    escribir('+56 9 8765 4321');
    expect(campo().value).toBe('+56987654321');
    expect(enviado).toBe('+56987654321');
  });

  it('avisa de las dos formas válidas si el número quedó incompleto', () => {
    render(<Prueba Campo={CampoTelefonoPasajero} inicial="+562212" />);
    expect(screen.getByText(/celular \(\+569/)).toBeTruthy();
    expect(screen.getByText(/fijo de Santiago \(\+562/)).toBeTruthy();
  });

  it('un número completo no muestra aviso', () => {
    render(<Prueba Campo={CampoTelefonoPasajero} inicial="+56221234567" />);
    expect(screen.queryByText(/fijo de Santiago/)).toBeNull();
  });
});

describe('CampoTelefono', () => {
  it('parte con +569 y solo agrega números', () => {
    render(<Prueba Campo={CampoTelefono} />);
    expect(campo().value).toBe('+569');
    expect(enviado).toBe('');
    escribir('+5691a2');
    expect(campo().value).toBe('+56912');
    expect(enviado).toBe('+56912');
  });
});
