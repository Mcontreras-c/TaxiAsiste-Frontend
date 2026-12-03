/**
 * Aviso por WhatsApp sin servicios de pago: se arma un enlace wa.me que abre WhatsApp con el
 * mensaje ya escrito. Nada sale solo; la persona que usa el panel presiona "Enviar".
 */

/**
 * Deja el teléfono como lo exige wa.me (solo dígitos, con código de país), o null si no sirve.
 * Acepta celulares chilenos (9 dígitos que empiezan en 9, con o sin 56) y números de otro país
 * siempre que vengan escritos con "+".
 */
export function numeroWhatsApp(telefono: string | null | undefined): string | null {
  const texto = (telefono ?? '').trim();
  if (!/^\+?[\d\s().-]+$/.test(texto)) return null;
  const digitos = texto.replace(/\D/g, '');
  if (/^9\d{8}$/.test(digitos)) return `56${digitos}`;
  if (digitos.startsWith('56')) return /^569\d{8}$/.test(digitos) ? digitos : null;
  return texto.startsWith('+') && digitos.length >= 8 && digitos.length <= 15 ? digitos : null;
}

/** Mismo texto que el correo que manda el servidor (usuarios/emails.py): no incluye el motivo. */
export function mensajeCuentaBloqueada(nombre: string): string {
  return (
    `Hola ${nombre},\n\n` +
    'Tu cuenta de TaxiAsiste fue bloqueada.\n\n' +
    'Para conocer el motivo y reactivarla, comunicate con la administracion del sindicato.\n\n' +
    'Saludos,\nTaxiAsiste'
  );
}

export function enlaceWhatsApp(telefono: string | null | undefined, mensaje: string): string | null {
  const numero = numeroWhatsApp(telefono);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : null;
}
