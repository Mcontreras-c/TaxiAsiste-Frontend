import apiClient from './client';
import type { Solicitud, EstadoSolicitud, Pasajero, ClienteAdmin } from '../types';
import { aFechaLocal } from '../utils/horarios';

export interface ResumenCentral {
  pendientes:  Solicitud[];
  en_curso:    Solicitud[];
  finalizadas: Solicitud[];
}

export const getSolicitudes = () =>
  apiClient.get<Solicitud[]>('/solicitudes/').then(r => r.data);

export const getResumenCentral = () =>
  apiClient.get<ResumenCentral>('/solicitudes/resumen_central/').then(r => r.data);

export const createSolicitud = (data: Partial<Solicitud>) =>
  apiClient.post<Solicitud>('/solicitudes/', data).then(r => r.data);

export const cambiarEstado = (id: number, estado: EstadoSolicitud, movil?: number, observacion?: string) =>
  apiClient.post(`/solicitudes/${id}/cambiar_estado/`, { estado, movil, observacion }).then(r => r.data);

export const buscarPasajeroPorRut = (rut: string) =>
  apiClient.get<Pasajero[]>(`/pasajeros/buscar_rut/?rut=${rut}`).then(r => r.data);

export const createPasajero = (data: { rut: string; nombre: string; apellido: string; telefono?: string | null }) =>
  apiClient.post<Pasajero>('/pasajeros/', {
    ...data,
    fecha_registro: aFechaLocal(new Date()),
  }).then(r => r.data);

export const actualizarTelefonoPasajero = (id: number, telefono: string) =>
  apiClient.patch<Pasajero>(`/pasajeros/${id}/`, { telefono }).then(r => r.data);

// Solo un Administrador: reinicia los incumplimientos y permite pedir moviles a domicilio otra vez.
export const levantarBloqueoPasajero = (id: number) =>
  apiClient.post<Pasajero>(`/pasajeros/${id}/levantar_bloqueo/`).then(r => r.data);

// Pasajeros que no se presentaron a alguna reserva (bloqueados primero).
export const getPasajerosConIncumplimientos = () =>
  apiClient.get<Pasajero[]>('/pasajeros/con_incumplimientos/').then(r => r.data);

// Corrige los datos de un pasajero. Telefono y domicilio: Central y Administrador. Nombre y apellido:
// solo Administrador (el servidor lo rechaza para los demas). El RUT no cambia.
export const editarPasajero = (
  id: number,
  data: { nombre?: string; apellido?: string; telefono: string | null; direccion_frecuente: string | null },
) => apiClient.patch<Pasajero>(`/pasajeros/${id}/`, data).then(r => r.data);

// ── Administracion de clientes (solo Administrador) ──────────────────────────────
export type FiltroClientes = '' | 'activos' | 'bloqueados' | 'baja';

export const getClientesAdmin = (q = '', estado: FiltroClientes = '') =>
  apiClient.get<ClienteAdmin[]>('/pasajeros/administracion/', { params: { q: q || undefined, estado: estado || undefined } })
    .then(r => r.data);

export const bloquearPasajero = (id: number, motivo?: string) =>
  apiClient.post<Pasajero>(`/pasajeros/${id}/bloquear/`, { motivo }).then(r => r.data);

// Baja logica: el cliente deja de aparecer al buscar pero conserva su historial.
export const darDeBajaPasajero = (id: number) =>
  apiClient.post<Pasajero>(`/pasajeros/${id}/dar_de_baja/`).then(r => r.data);

export const reactivarPasajero = (id: number) =>
  apiClient.post<Pasajero>(`/pasajeros/${id}/reactivar/`).then(r => r.data);
