import { describe, expect, it } from 'vitest';
import {
  errorPassword, formatearRut, formatearRutAlEscribir, limpiarDireccion, limpiarMonto, limpiarNombre,
  limpiarBusqueda, limpiarPatente, limpiarRut, limpiarTelefono, limpiarTexto, limpiarUsername, patenteValida, rutValido,
  emailValido, limpiarAnio, limpiarEmail, limpiarPassword, limpiarRutEscrito,
  telefonoInicial, telefonoParaEnviar, telefonoValido, codigoValido, limpiarCodigo,
} from './campos';
import { errorDocumento } from './documentos';

describe('RUT', () => {
  it('pone el guion solo al completar el número (9 millones y 21 millones)', () => {
    expect(formatearRutAlEscribir('912345')).toBe('912345');
    expect(formatearRutAlEscribir('9123456')).toBe('9123456-');
    expect(formatearRutAlEscribir('91234567')).toBe('9123456-7');
    expect(formatearRutAlEscribir('2123456')).toBe('2123456');
    expect(formatearRutAlEscribir('21234567')).toBe('21234567-');
    expect(formatearRutAlEscribir('212345678')).toBe('21234567-8');
  });

  it('guarda sin puntos ni guion', () => {
    expect(limpiarRut('12.345.678-5')).toBe('123456785');
    expect(limpiarRut("12345678-k' OR 1=1")).toBe('123456781'); // solo digitos y K, maximo 9
    expect(limpiarRut('1K2K')).toBe('12K');
    expect(formatearRut('123456785')).toBe('12345678-5');
    expect(formatearRut(null)).toBe('');
  });

  it('valida el dígito verificador', () => {
    expect(rutValido('123456785')).toBe(true);
    expect(rutValido('12.345.678-5')).toBe(true);
    expect(rutValido('123456789')).toBe(false);
    expect(rutValido('')).toBe(false);
  });
});

describe('teléfono', () => {
  it('siempre empieza con +569 y admite 8 dígitos', () => {
    expect(limpiarTelefono('+5691', '+569')).toBe('+5691');
    expect(limpiarTelefono('+569123456789', '+56912345678')).toBe('+56912345678');
    expect(limpiarTelefono('+569abc<12', '+569')).toBe('+56912');
    expect(limpiarTelefono('+56', '+569')).toBe('+569');
    expect(limpiarTelefono('', '+569')).toBe('');
  });

  it('entiende un número pegado con 9 o +56 9 delante', () => {
    expect(limpiarTelefono('+569912345678', '+569')).toBe('+56912345678');
    expect(limpiarTelefono('+569+56 9 1234 5678', '+569')).toBe('+56912345678');
    expect(limpiarTelefono('56912345678', '')).toBe('+56912345678');
  });

  it('convierte formatos antiguos y no envía el prefijo solo', () => {
    expect(telefonoInicial('912345678')).toBe('+56912345678');
    expect(telefonoInicial('+56 9 1234 5678')).toBe('+56912345678');
    expect(telefonoInicial(null)).toBe('');
    expect(telefonoParaEnviar('+569')).toBeNull();
    expect(telefonoValido('+569')).toBe(true);
    expect(telefonoValido('+5691234')).toBe(false);
  });
});

describe('caracteres', () => {
  it('quita lo que no corresponde sin romper nombres legítimos', () => {
    expect(limpiarNombre("María O'Higgins-Núñez")).toBe("María O'Higgins-Núñez");
    expect(limpiarNombre('Juan<script>1;')).toBe('Juanscript');
    expect(limpiarDireccion('Av. Pajaritos #3000, Depto 4°<>;{}')).toBe('Av. Pajaritos #3000, Depto 4°');
    expect(limpiarTexto('<b>hola</b>\u0000')).toBe('bhola/b');
    expect(limpiarUsername("admin' --")).toBe('admin--');
    expect(limpiarBusqueda("O'Higgins 12.345-K +569; x=<1>{}")).toBe("O'Higgins 12.345-K +569 x1");
    expect(limpiarMonto('-5.000,50e3')).toBe('5000503');
    expect(limpiarPatente('ab-cd 12xx')).toBe('ABCD12');
    expect(patenteValida('ABCD12')).toBe(true);
    expect(patenteValida('AB1234')).toBe(true);
    expect(patenteValida('A12345')).toBe(false);
  });

  it('cada campo admite solo lo suyo', () => {
    expect(limpiarTexto('  Portón azul; "x"=1 {a} [b] \\ | * @ ^ ~ `')).toBe('Portón azul x1 a b       ');
    expect(limpiarTexto('¿Llega a las 10:30? Sí, (2° piso) - $5.000 + peaje!\nOk'))
      .toBe('¿Llega a las 10:30? Sí, (2° piso) - $5.000 + peaje!\nOk');
    expect(limpiarNombre(" -'Ana  María")).toBe('Ana María');
    expect(limpiarDireccion('  #;Calle   Uno')).toBe('Calle Uno');
    expect(limpiarEmail('a b<c>@@co@rreo.cl;')).toBe('abc@correo.cl');
    expect(emailValido('abc@correo.cl')).toBe(true);
    expect(emailValido('abc@correo.c1')).toBe(false);
    expect(limpiarPassword('Cl4ve !@#;<>"\'\\/ {}ñ')).toBe('Cl4ve!@#ñ');
    expect(limpiarPatente('1AB2CD34')).toBe('AB2' + '3' + '4');
    expect(limpiarPatente('abc1d23')).toBe('ABCD23');
    expect(limpiarRutEscrito('12K')).toBe('12');
    expect(limpiarRutEscrito('1234567k')).toBe('1234567K');
    expect(limpiarMonto('000120')).toBe('120');
    expect(limpiarAnio('0a2020')).toBe('2020');
  });

  it('exige contraseñas de 8 con letras y números', () => {
    expect(errorPassword('abc123')).not.toBeNull();
    expect(errorPassword('abcdefgh')).not.toBeNull();
    expect(errorPassword('12345678')).not.toBeNull();
    expect(errorPassword('abcd1234')).toBeNull();
  });

  it('el código de recuperación se escribe en mayúsculas, con guion automático y sin caracteres confusos', () => {
    expect(limpiarCodigo('abcd')).toBe('ABCD');
    expect(limpiarCodigo('abcd2345')).toBe('ABCD-2345');
    expect(limpiarCodigo('abcd-2345')).toBe('ABCD-2345');
    expect(limpiarCodigo(' ab cd\t23 45 ')).toBe('ABCD-2345');
    expect(limpiarCodigo('0O1IL U')).toBe(''); // 0, O, 1, I, L y U no existen en el código
    expect(limpiarCodigo("AB'--;<>CD")).toBe('ABCD'); // comillas, guiones y signos se descartan
    expect(limpiarCodigo('ABCDEFGHJKMN')).toBe('ABCD-EFGH'); // nunca más de 8
    expect(codigoValido('ABCD-2345')).toBe(true);
    expect(codigoValido('ABCD-234')).toBe(false);
    expect(codigoValido('')).toBe(false);
  });

  it('solo acepta documentos permitidos y livianos', () => {
    expect(errorDocumento({ name: 'acta.PDF', size: 100 })).toBeNull();
    expect(errorDocumento({ name: 'virus.exe', size: 100 })).not.toBeNull();
    expect(errorDocumento({ name: 'sin_extension', size: 100 })).not.toBeNull();
    expect(errorDocumento({ name: 'foto.png', size: 11 * 1024 * 1024 })).not.toBeNull();
  });
});
