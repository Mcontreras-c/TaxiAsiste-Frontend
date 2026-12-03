// Reglas de campos del panel web: las mismas del servidor (taxiasiste/utils/campos.py).
// `limpiar*` quita lo que no corresponde mientras se escribe o se pega; `*Valido` / `error*`
// revisan antes de enviar. Son una ayuda para quien escribe: el control real es el del servidor.

export const PASSWORD_MIN_LEN = 8;
export const PASSWORD_MAX_LEN = 72;
export const PREFIJO_TELEFONO = '+569';

export const MAXIMOS = {
  nombre: 60,
  direccion: 200,
  texto: 500,
  motivo: 200,
  observacionCuota: 300,
  descripcion: 300,
  titulo: 150,
  descripcionEvento: 1000,
  vehiculo: 50,
  color: 30,
  username: 30,
  email: 100,
  busqueda: 100,
} as const;

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

const soloPermitidos = (valor: string, noPermitidos: RegExp, maximo: number) =>
  valor.normalize('NFC').replace(noPermitidos, '').slice(0, maximo);

/** Nombres y apellidos: letras, espacio, apóstrofo, punto y guion (O'Higgins, Pérez-Cotapos). */
export const limpiarNombre = (v: string) => soloPermitidos(v, /[^\p{L} '’.-]/gu, MAXIMOS.nombre);

export const limpiarDireccion = (v: string) =>
  soloPermitidos(v, /[^\p{L}\p{N} .,#\-°º/'()&:+]/gu, MAXIMOS.direccion);

/** Observaciones, motivos y descripciones: cualquier signo salvo < y > (y caracteres de control). */
export const limpiarTexto = (v: string, maximo: number = MAXIMOS.texto) =>
  v.replace(CONTROL, '').replace(/[<>]/g, '').slice(0, maximo);

export const limpiarBusqueda = (v: string) => limpiarTexto(v, MAXIMOS.busqueda).replace(/[\r\n\t]/g, '');

/** Marca y modelo del vehículo. */
export const limpiarAlfanumerico = (v: string) => soloPermitidos(v, /[^\p{L}\p{N} \-./]/gu, MAXIMOS.vehiculo);

export const limpiarColor = (v: string) => soloPermitidos(v, /[^\p{L} \-/]/gu, MAXIMOS.color);

export const limpiarPatente = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);

export const limpiarUsername = (v: string) => v.replace(/[^A-Za-z0-9._-]/g, '').slice(0, MAXIMOS.username);

export const limpiarEmail = (v: string) =>
  v.replace(CONTROL, '').replace(/[\s<>()",;:\\]/g, '').slice(0, MAXIMOS.email);

/** Montos en pesos: solo dígitos, sin puntos ni signos. */
export const limpiarMonto = (v: string) => v.replace(/\D/g, '').slice(0, 9);

export const limpiarAnio = (v: string) => v.replace(/\D/g, '').slice(0, 4);

export const limpiarPassword = (v: string) => v.replace(CONTROL, '').slice(0, PASSWORD_MAX_LEN);

// ── RUT ──────────────────────────────────────────────────────────────────────
// Se guarda y se envía SIN puntos ni guion; el guion es solo para mostrarlo.

export const limpiarRut = (v: string | null | undefined) =>
  (v ?? '').toUpperCase().replace(/[^0-9K]/g, '').replace(/K(?=.)/g, '').replace(/^0+/, '').slice(0, 9);

/** RUT completo para mostrar: '123456785' -> '12345678-5'. */
export const formatearRut = (v: string | null | undefined) => {
  const limpio = limpiarRut(v);
  return limpio.length > 1 ? `${limpio.slice(0, -1)}-${limpio.slice(-1)}` : limpio;
};

/**
 * RUT mientras se escribe: el guion aparece solo al completar el número. Los que empiezan con
 * 1 o 2 (10 a 29 millones, ej. 21 millones) tienen 8 dígitos; el resto (ej. 9 millones), 7.
 */
export const formatearRutAlEscribir = (v: string) => {
  const limpio = limpiarRut(v);
  const cuerpo = /^[12]/.test(limpio) ? 8 : 7;
  if (limpio.length < cuerpo) return limpio;
  if (limpio.length === cuerpo) return `${limpio}-`;
  if (limpio.length === cuerpo + 1) return `${limpio.slice(0, cuerpo)}-${limpio.slice(cuerpo)}`;
  return formatearRut(limpio);
};

export function digitoVerificador(cuerpo: string): string {
  let suma = 0;
  let factor = 2;
  for (let i = cuerpo.length - 1; i >= 0; i -= 1) {
    suma += Number(cuerpo[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  return resto === 10 ? 'K' : String(resto);
}

export const rutValido = (v: string) => {
  const limpio = limpiarRut(v);
  return /^[1-9]\d{6,7}[\dK]$/.test(limpio) && digitoVerificador(limpio.slice(0, -1)) === limpio.slice(-1);
};

// ── Teléfono (solo celulares de Chile) ───────────────────────────────────────
/**
 * Lo que queda en el campo después de escribir o pegar: siempre '+569' + hasta 8 dígitos, o ''.
 * `anterior` sirve para reconocer un pegado (llegan varios caracteres de una vez).
 */
export function limpiarTelefono(escrito: string, anterior = ''): string {
  if (PREFIJO_TELEFONO.startsWith(escrito)) return escrito === '' ? '' : PREFIJO_TELEFONO;
  const pegado = escrito.length - (anterior || PREFIJO_TELEFONO).length > 1;
  const conPrefijo = escrito.startsWith(PREFIJO_TELEFONO);
  let resto = (conPrefijo ? escrito.slice(PREFIJO_TELEFONO.length) : escrito).replace(/\D/g, '');
  // Quien pega un numero completo trae de nuevo el 9 o el 569.
  if (pegado || !conPrefijo) {
    if (resto.length >= 11 && resto.startsWith('569')) resto = resto.slice(3);
    else if (resto.length >= 9 && resto.startsWith('9')) resto = resto.slice(1);
  }
  return PREFIJO_TELEFONO + resto.slice(0, 8);
}

/** Valor de partida de un campo con un teléfono guardado, aunque esté en un formato antiguo. */
export function telefonoInicial(guardado: string | null | undefined): string {
  const digitos = (guardado ?? '').replace(/\D/g, '');
  const celular = /^(?:56)?9(\d{8})$/.exec(digitos);
  if (celular) return PREFIJO_TELEFONO + celular[1];
  return guardado ?? '';
}

export const telefonoVacio = (v: string) => v === '' || v === PREFIJO_TELEFONO;
export const telefonoValido = (v: string) => telefonoVacio(v) || /^\+569\d{8}$/.test(v);
/** Lo que se manda al servidor: null si solo está el prefijo. */
export const telefonoParaEnviar = (v: string) => (telefonoVacio(v) ? null : v);

export const ERROR_RUT = 'RUT inválido: revisa el número y el dígito verificador.';
export const ERROR_TELEFONO = 'El celular debe tener 8 dígitos después de +569.';

// ── Otras validaciones ───────────────────────────────────────────────────────
export const nombreValido = (v: string) => (v.match(/\p{L}/gu)?.length ?? 0) >= 2;
export const patenteValida = (v: string) => /^([A-Z]{2}\d{4}|[A-Z]{4}\d{2})$/.test(v);
export const usernameValido = (v: string) => /^[A-Za-z0-9._-]{3,30}$/.test(v);
export const emailValido = (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v);

export function errorPassword(v: string): string | null {
  if (v.length < PASSWORD_MIN_LEN) return `La nueva contraseña debe tener al menos ${PASSWORD_MIN_LEN} caracteres.`;
  if (v.length > PASSWORD_MAX_LEN) return `La contraseña admite hasta ${PASSWORD_MAX_LEN} caracteres.`;
  if (!/\p{L}/u.test(v) || !/\d/.test(v)) return 'La contraseña debe tener letras y números.';
  return null;
}

export function anioValido(v: string, actual = new Date().getFullYear()): boolean {
  const anio = Number(v);
  return /^\d{4}$/.test(v) && anio >= 1980 && anio <= actual + 1;
}
