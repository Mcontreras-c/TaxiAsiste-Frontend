import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nombreDescarga } from '../utils/documentos';
import AgendaPage from './Agenda';

const contenido = new Blob(['%PDF']);
const descargar = vi.fn().mockResolvedValue(contenido);
const guardar = vi.fn();

vi.mock('../api/agenda', () => ({
  getEventosAgenda: vi.fn().mockResolvedValue([]),
  getDocumentosAgenda: vi.fn().mockResolvedValue([{
    id_documento: 7, nombre: 'Acta de marzo', nombre_archivo: 'escaneo_01.pdf', categoria: null,
    usuario_subio: 1, usuario_subio_nombre: 'secretaria', fecha_subida: '2026-03-01T10:00:00Z', tamano_bytes: 1200,
  }]),
  descargarDocumentoAgenda: (...args: unknown[]) => descargar(...args),
}));
vi.mock('../utils/guardarArchivo', () => ({ guardarArchivo: (...args: unknown[]) => guardar(...args) }));

afterEach(() => { cleanup(); descargar.mockClear(); guardar.mockClear(); });

describe('documentos de secretaría', () => {
  it('se descargan por la API (con sesión) y no con un enlace directo', async () => {
    const { container } = render(<AgendaPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'Descargar Acta de marzo' }));

    await waitFor(() => expect(guardar).toHaveBeenCalledWith(contenido, 'Acta de marzo.pdf'));
    expect(descargar).toHaveBeenCalledWith(7);
    expect(container.querySelector('a[href]')).toBeNull();
  });

  it('el nombre del archivo guardado no admite barras ni repite la extensión', () => {
    expect(nombreDescarga('Acta 1/2', 'x.PDF')).toBe('Acta 1 2.pdf');
    expect(nombreDescarga('foto.jpg', 'a.jpg')).toBe('foto.jpg');
    expect(nombreDescarga('   ', 'a.docx')).toBe('documento.docx');
  });
});
