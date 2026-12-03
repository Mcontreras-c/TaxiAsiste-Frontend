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
