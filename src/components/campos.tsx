import { useState } from 'react';
import { TextField, type TextFieldProps } from '@mui/material';
import {
  ERROR_TELEFONO, ERROR_TELEFONO_PASAJERO, PREFIJO_TELEFONO, PREFIJO_TELEFONO_PASAJERO, formatearRut,
  formatearRutAlEscribir, limpiarRutEscrito, limpiarTelefono, limpiarTelefonoPasajero, rutValido, telefonoPasajeroValido,
  telefonoValido,
} from '../utils/campos';

type Base = Omit<TextFieldProps, 'value' | 'onChange' | 'type'> & {
  value: string;
  onChange: (valor: string) => void;
};

/**
 * RUT: el guion se pone solo y es únicamente visual. `value` y `onChange` manejan el RUT sin
 * puntos ni guion, que es como se envía y se guarda.
 */
export function CampoRut({ value, onChange, onBlur, onFocus, error, helperText, ...resto }: Base) {
  const [escribiendo, setEscribiendo] = useState(false);
  const mostrado = escribiendo ? formatearRutAlEscribir(value) : formatearRut(value);
  const invalido = !escribiendo && value !== '' && !rutValido(value);

  return (
    <TextField
      {...resto}
      value={mostrado}
      error={error || invalido}
      helperText={invalido ? 'RUT inválido' : helperText}
      placeholder={resto.placeholder ?? '12345678-5'}
      onChange={e => {
        const escrito = e.target.value;
        let limpio = limpiarRutEscrito(escrito);
        // Borrar justo el guion automático borra el número que está antes.
        if (mostrado.endsWith('-') && escrito === mostrado.slice(0, -1)) limpio = limpio.slice(0, -1);
        onChange(limpio);
      }}
      onFocus={e => { setEscribiendo(true); onFocus?.(e); }}
      onBlur={e => { setEscribiendo(false); onBlur?.(e); }}
    />
  );
}

/**
 * Celular chileno: el campo parte con +569 y solo hay que escribir los 8 dígitos.
 * Con `permiteFijo` (teléfono de un pasajero) parte con +56 y acepta un celular (+569) o un fijo de
 * Santiago (+562), cada uno con 8 dígitos más.
 */
export function CampoTelefono({
  value, onChange, onBlur, onFocus, error, helperText, permiteFijo = false, ...resto
}: Base & { permiteFijo?: boolean }) {
  const [escribiendo, setEscribiendo] = useState(false);
  const prefijo = permiteFijo ? PREFIJO_TELEFONO_PASAJERO : PREFIJO_TELEFONO;
  const invalido = !escribiendo && !(permiteFijo ? telefonoPasajeroValido(value) : telefonoValido(value));

  return (
    <TextField
      {...resto}
      type="tel"
      value={value || prefijo}
      error={error || invalido}
      helperText={invalido ? (permiteFijo ? ERROR_TELEFONO_PASAJERO : ERROR_TELEFONO) : helperText}
      onChange={e => onChange(permiteFijo ? limpiarTelefonoPasajero(e.target.value) : limpiarTelefono(e.target.value, value))}
      onFocus={e => { setEscribiendo(true); onFocus?.(e); }}
      onBlur={e => { setEscribiendo(false); onBlur?.(e); }}
    />
  );
}
