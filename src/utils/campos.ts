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

const soloPermitidos = (valor: string, noPermitidos: RegExp, maximo: number) =>
  valor.normalize('NFC').replace(noPermitidos, '').slice(0, maximo);

/** Nombres y apellidos: letras, espacio, apóstrofo, punto y guion (O'Higgins, Pérez-Cotapos). */
export const limpiarNombre = (v: string) =>
  soloPermitidos(v, /[^\p{L} '’.-]/gu, Infinity)
    .replace(/^[^\p{L}]+/u, '')
    .replace(/([ '’.-])\1+/g, '$1')
    .slice(0, MAXIMOS.nombre);

export const limpiarDireccion = (v: string) =>
  soloPermitidos(v, /[^\p{L}\p{N} .,#\-°º/'()&:+]/gu, Infinity)
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .replace(/ {2,}/g, ' ')
    .slice(0, MAXIMOS.direccion);

/** Observaciones, motivos y descripciones: letras, números y puntuación de uso común. */
export const limpiarTexto = (v: string, maximo: number = MAXIMOS.texto) =>
  soloPermitidos(v, /[^\p{L}\p{N} \n.,:()\-_°º#/¿?¡!'’$%&+]/gu, Infinity).replace(/^\s+/, '').slice(0, maximo);

/** Buscadores: lo que puede aparecer en un nombre, RUT, teléfono, correo, patente o dirección. */
export const limpiarBusqueda = (v: string) =>
  soloPermitidos(v, /[^\p{L}\p{N} .,#\-°º'’+_@]/gu, MAXIMOS.busqueda);

/** Marca y modelo del vehículo. */
export const limpiarAlfanumerico = (v: string) => soloPermitidos(v.replace(/^[^\p{L}\p{N}]+/u, ''), /[^\p{L}\p{N} \-./]/gu, MAXIMOS.vehiculo);

export const limpiarColor = (v: string) =>
  soloPermitidos(v.replace(/^[^\p{L}]+/u, ''), /[^\p{L} \-/]/gu, MAXIMOS.color);

/** Patente chilena (ABCD12 o AB1234): cada posición admite solo letra o número según corresponda. */
export function limpiarPatente(v: string): string {
  let patente = '';
  for (const c of v.toUpperCase().replace(/[^A-Z0-9]/g, '')) {
    const letra = /[A-Z]/.test(c);
    const i = patente.length;
    const admitido = i < 2 ? letra : i === 2 || (i === 3 ? letra === /[A-Z]/.test(patente[2]) : !letra);
    if (i < 6 && admitido) patente += c;
  }
  return patente;
}

export const limpiarUsername = (v: string) => v.replace(/[^A-Za-z0-9._-]/g, '').slice(0, MAXIMOS.username);

/** Correo: letras sin tilde, números, . _ % + - y una sola @. */
export const limpiarEmail = (v: string) => {
  const [usuario, ...dominio] = v.replace(/[^A-Za-z0-9._%+\-@]/g, '').split('@');
  return (dominio.length ? `${usuario}@${dominio.join('')}` : usuario).slice(0, MAXIMOS.email);
};

/**
 * Código de recuperación de clave: llega por correo como ABCD-EFGH. Sin 0/O, 1/I/L ni U, porque se lee y se
 * escribe a mano. Se escribe en mayúsculas y el guion se pone solo.
 */
export const LARGO_CODIGO = 8;
export const limpiarCodigo = (v: string) => {
  const c = v.toUpperCase().replace(/[^2-9A-HJKMNP-TV-Z]/g, '').slice(0, LARGO_CODIGO);
  return c.length > 4 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
};
export const codigoValido = (v: string) => v.replace('-', '').length === LARGO_CODIGO;

/** Montos en pesos: solo dígitos, sin puntos ni signos. */
export const limpiarMonto = (v: string) => v.replace(/\D/g, '').replace(/^0+/, '').slice(0, 9);

export const limpiarAnio = (v: string) => v.replace(/\D/g, '').replace(/^[^12]+/, '').slice(0, 4);

/** `maximo` es mayor al escribir una clave ya existente (ingreso), que puede ser antigua. */
export const limpiarPassword = (v: string, maximo: number = PASSWORD_MAX_LEN) =>
  soloPermitidos(v, /[^\p{L}0-9!@#$%&*()_\-+=.,?:]/gu, maximo);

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

/** Como `limpiarRut`, para lo que se escribe: la K solo entra como dígito verificador. */
export const limpiarRutEscrito = (v: string) => limpiarRut(v).replace(/^(\d{0,6})K$/, '$1');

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

// ── Teléfono del pasajero: celular (+569) o fijo de Santiago (+562) ──────────
// Los socios y usuarios siguen con celular: a ellos se les escribe por WhatsApp.
export const PREFIJO_TELEFONO_PASAJERO = '+56';

/**
 * Lo que queda en el campo después de escribir o pegar: '+56', el primer dígito (9 celular, 2 fijo de
 * Santiago) y hasta 8 dígitos más; o ''. Un primer dígito distinto de 9 y 2 no se deja escribir.
 */
export function limpiarTelefonoPasajero(escrito: string): string {
  if (PREFIJO_TELEFONO_PASAJERO.startsWith(escrito)) return escrito === '' ? '' : PREFIJO_TELEFONO_PASAJERO;
  const conPrefijo = escrito.startsWith(PREFIJO_TELEFONO_PASAJERO);
  let resto = (conPrefijo ? escrito.slice(PREFIJO_TELEFONO_PASAJERO.length) : escrito).replace(/\D/g, '');
  // Quien pega un número completo trae de nuevo el 56: ningún teléfono válido empieza con 5 tras el prefijo.
  if (resto.length >= 11 && resto.startsWith('56')) resto = resto.slice(2);
  if (!/^[29]/.test(resto)) resto = '';
  return PREFIJO_TELEFONO_PASAJERO + resto.slice(0, 9);
}

/** Valor de partida de un campo con el teléfono guardado de un pasajero, aunque esté en un formato antiguo. */
export function telefonoPasajeroInicial(guardado: string | null | undefined): string {
  const digitos = (guardado ?? '').replace(/\D/g, '');
  const coincide = /^(?:56)?([29]\d{8})$/.exec(digitos);
  return coincide ? PREFIJO_TELEFONO_PASAJERO + coincide[1] : (guardado ?? '');
}

export const telefonoPasajeroVacio = (v: string) => v === '' || v === PREFIJO_TELEFONO_PASAJERO;
export const telefonoPasajeroValido = (v: string) => telefonoPasajeroVacio(v) || /^\+56[29]\d{8}$/.test(v);
/** Lo que se manda al servidor: null si solo está el prefijo. */
export const telefonoPasajeroParaEnviar = (v: string) => (telefonoPasajeroVacio(v) ? null : v);
export const ERROR_TELEFONO_PASAJERO = 'Escribe un celular (+569 y 8 dígitos) o un fijo de Santiago (+562 y 8 dígitos).';

export const ERROR_RUT = 'RUT inválido: revisa el número y el dígito verificador.';
export const ERROR_TELEFONO = 'El celular debe tener 8 dígitos después de +569.';

// ── Otras validaciones ───────────────────────────────────────────────────────
export const nombreValido = (v: string) => (v.match(/\p{L}/gu)?.length ?? 0) >= 2;
export const patenteValida = (v: string) => /^([A-Z]{2}\d{4}|[A-Z]{4}\d{2})$/.test(v);
export const usernameValido = (v: string) => /^[A-Za-z0-9._-]{3,30}$/.test(v);
export const emailValido = (v: string) => /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(v);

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
