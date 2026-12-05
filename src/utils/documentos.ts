// Mismas reglas que el servidor (agenda/serializers.py), que ademas revisa el contenido del archivo.
export const EXTENSIONES_DOCUMENTO = ['pdf', 'png', 'jpg', 'jpeg', 'docx', 'xlsx', 'doc', 'xls'];
const TAMANO_MAXIMO = 10 * 1024 * 1024;

/** Nombre con el que se guarda lo descargado: el que se le puso al documento, con la extension del archivo. */
export function nombreDescarga(nombre: string, nombreArchivo: string): string {
  const extension = nombreArchivo.includes('.') ? nombreArchivo.split('.').pop()!.toLowerCase() : '';
  const base = nombre.replace(/[\\/:*?"<>|]+/g, ' ').trim() || 'documento';
  return !extension || base.toLowerCase().endsWith(`.${extension}`) ? base : `${base}.${extension}`;
}

export function errorDocumento(archivo: { name: string; size: number }): string | null {
  const extension = archivo.name.includes('.') ? archivo.name.split('.').pop()!.toLowerCase() : '';
  if (!EXTENSIONES_DOCUMENTO.includes(extension)) return 'Solo se aceptan PDF, Word, Excel o imágenes JPG/PNG.';
  if (archivo.size > TAMANO_MAXIMO) return 'El archivo supera los 10 MB.';
  return null;
}
