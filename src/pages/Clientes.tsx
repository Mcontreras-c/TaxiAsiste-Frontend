import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, IconButton, InputAdornment, TextField, Tooltip, Typography,
  ToggleButton, ToggleButtonGroup,
} from '@mui/material';
import { Contact, Lock, LockOpen, Pencil, RefreshCw, Search, UserCheck, UserX } from 'lucide-react';
import {
  getClientesAdmin, bloquearPasajero, levantarBloqueoPasajero, darDeBajaPasajero, reactivarPasajero,
  type FiltroClientes,
} from '../api/solicitudes';
import type { ClienteAdmin, Pasajero } from '../types';
import { InitialsAvatar } from '../components/InitialsAvatar';
import EditarPasajeroDialog from '../components/EditarPasajeroDialog';
import { detalleDeError } from '../utils/errores';
import { MAXIMOS, formatearRut, limpiarBusqueda, limpiarTexto } from '../utils/campos';
import ConfirmarBajaDialog from '../components/ConfirmarBajaDialog';

const FILTROS: { valor: FiltroClientes; etiqueta: string }[] = [
  { valor: '', etiqueta: 'Todos' },
  { valor: 'activos', etiqueta: 'Activos' },
  { valor: 'bloqueados', etiqueta: 'Bloqueados' },
  { valor: 'baja', etiqueta: 'De baja' },
];

function estadoDe(c: ClienteAdmin) {
  if (!c.activo) return { texto: 'De baja', bg: 'rgba(255,255,255,.07)', fg: 'rgba(255,255,255,.70)' };
  if (c.bloqueado_domicilio) return { texto: 'Bloqueado', bg: 'rgba(248,113,113,.14)', fg: '#f87171' };
  return { texto: 'Activo', bg: 'rgba(52,211,153,.14)', fg: '#34d399' };
}

// Pantalla del Administrador: todos los clientes (pasajeros) del sindicato, para editarlos,
// bloquearlos o darlos de baja. La baja nunca borra: el historial de viajes se conserva.
// Tabla solo cuando a la lista le caben las 7 columnas; con menos ancho cada cliente va en dos o tres
// lineas, y ahi los numeros llevan su nombre porque ya no hay encabezado que los explique.
const TABLA = '@container (min-width: 820px)';
const COLUMNAS_TABLA = '2.4fr 1.2fr .8fr .8fr .9fr 1fr 1.3fr';

function Rotulo({ children }: { children: string }) {
  return <Box component="span" sx={{ color: 'text.secondary', [TABLA]: { display: 'none' } }}>{children}</Box>;
}

export default function Clientes() {
  const [clientes, setClientes] = useState<ClienteAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [buscar, setBuscar] = useState('');
  const [filtro, setFiltro] = useState<FiltroClientes>('');
  const [editando, setEditando] = useState<Pasajero | null>(null);
  const [aBaja, setABaja] = useState<ClienteAdmin | null>(null);
  const [procesando, setProcesando] = useState(false);
  const [version, setVersion] = useState(0);
  const recargar = () => setVersion(v => v + 1);
  const [errorBaja, setErrorBaja] = useState<string | null>(null);

  // Se vuelve a pedir la lista al cambiar la busqueda, el filtro o despues de una accion (version).
  useEffect(() => {
    let vigente = true;
    getClientesAdmin(buscar, filtro)
      .then(datos => { if (vigente) { setClientes(datos); setError(null); } })
      .catch(err => { if (vigente) setError(detalleDeError(err, 'No se pudieron cargar los clientes.')); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [buscar, filtro, version]);
  // La busqueda se envia al servidor un instante despues de dejar de escribir.
  useEffect(() => {
    const id = setTimeout(() => setBuscar(texto.trim()), 300);
    return () => clearTimeout(id);
  }, [texto]);

  const accion = async (fn: () => Promise<unknown>, mensajeError: string) => {
    setError(null);
    try { await fn(); recargar(); }
    catch (err) { setError(detalleDeError(err, mensajeError)); }
  };

  const bloquear = (c: ClienteAdmin) => {
    const motivo = window.prompt(`Motivo del bloqueo de ${c.nombre_completo} (opcional):`, '');
    if (motivo === null) return;
    void accion(() => bloquearPasajero(c.id_pasajero, limpiarTexto(motivo, MAXIMOS.motivo).trim()), 'No se pudo bloquear al cliente.');
  };

  const confirmarBaja = async () => {
    if (!aBaja) return;
    setProcesando(true); setErrorBaja(null);
    try {
      await darDeBajaPasajero(aBaja.id_pasajero);
      setABaja(null);
      recargar();
    } catch (err) {
      setErrorBaja(detalleDeError(err, 'No se pudo dar de baja al cliente.'));
    } finally { setProcesando(false); }
  };

  const total = clientes.length;
  const bloqueados = clientes.filter(c => c.activo && c.bloqueado_domicilio).length;

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5, flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Contact size={24} color="#FFDE00" />
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: 24, lineHeight: 1.1 }}>Clientes</Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              Pasajeros registrados · {total} {total === 1 ? 'cliente' : 'clientes'}{bloqueados ? ` · ${bloqueados} bloqueados` : ''}
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={recargar} aria-label="Actualizar" title="Actualizar"><RefreshCw size={18} /></IconButton>
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        <TextField
          size="small" placeholder="Buscar por RUT, nombre o teléfono…" value={texto}
          onChange={e => setTexto(limpiarBusqueda(e.target.value))} sx={{ width: 360, maxWidth: '100%' }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={16} /></InputAdornment> } }}
        />
        <ToggleButtonGroup size="small" exclusive value={filtro} onChange={(_, v) => v !== null && setFiltro(v)}>
          {FILTROS.map(f => <ToggleButton key={f.valor || 'todos'} value={f.valor} sx={{ px: 1.75, textTransform: 'none' }}>{f.etiqueta}</ToggleButton>)}
        </ToggleButtonGroup>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box className="vidrio-tarjeta" sx={{ borderRadius: 4, overflow: 'hidden', containerType: 'inline-size' }}>
        <Box sx={{
          display: 'none', [TABLA]: { display: 'grid' }, gridTemplateColumns: COLUMNAS_TABLA, gap: 1.5,
          px: 2.5, py: 1.25, fontSize: 11, fontWeight: 700, letterSpacing: 0.5, textTransform: 'uppercase', color: 'text.secondary',
          borderBottom: '1px solid rgba(255,255,255,.08)',
        }}>
          <span>Cliente</span><span>Teléfono</span><span>Solicitudes</span><span>Reservas</span><span>Faltas</span><span>Estado</span><span style={{ textAlign: 'right' }}>Acciones</span>
        </Box>

        {cargando && clientes.length === 0 ? (
          <Box sx={{ p: 5, textAlign: 'center' }}><CircularProgress size={26} /></Box>
        ) : clientes.length === 0 ? (
          <Box sx={{ p: 5, textAlign: 'center', color: 'text.secondary', fontSize: 14 }}>
            No hay clientes que coincidan con la búsqueda.
          </Box>
        ) : clientes.map(c => {
          const est = estadoDe(c);
          return (
            <Box key={c.id_pasajero} sx={{
              display: 'flex', flexWrap: 'wrap', [TABLA]: { display: 'grid' }, gridTemplateColumns: COLUMNAS_TABLA,
              gap: 1.5, alignItems: 'center', px: 2.5, py: 1.5, borderBottom: '1px solid rgba(255,255,255,.06)',
              opacity: c.activo ? 1 : 0.6,
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: '1 1 100%' }}>
                <InitialsAvatar nombre={c.nombre_completo} size={38} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography noWrap sx={{ fontWeight: 700, fontSize: 14.5 }}>{c.nombre_completo}</Typography>
                  <Typography sx={{ fontSize: 12, color: 'text.secondary', fontFamily: 'Roboto Mono, monospace' }}>{formatearRut(c.rut)}</Typography>
                </Box>
              </Box>
              <Typography sx={{ fontSize: 13.5 }}>{c.telefono ?? '—'}</Typography>
              <Typography sx={{ fontSize: 13.5 }}><Rotulo>Solicitudes: </Rotulo>{c.solicitudes}</Typography>
              <Typography sx={{ fontSize: 13.5 }}><Rotulo>Reservas: </Rotulo>{c.reservas}</Typography>
              <Typography sx={{ fontSize: 13.5, color: c.incumplimientos ? '#fbbf24' : 'text.secondary' }}>
                <Rotulo>Faltas: </Rotulo>{c.incumplimientos}
              </Typography>
              <Box><Chip size="small" label={est.texto} sx={{ bgcolor: est.bg, color: est.fg }} /></Box>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5, ml: 'auto', [TABLA]: { ml: 0 } }}>
                <Tooltip title="Editar datos"><span>
                  <IconButton size="small" onClick={() => setEditando(c)} disabled={!c.activo} aria-label="Editar"><Pencil size={16} /></IconButton>
                </span></Tooltip>
                {c.activo && !c.bloqueado_domicilio && (
                  <Tooltip title="Bloquear (no puede pedir móviles a domicilio)">
                    <IconButton size="small" onClick={() => bloquear(c)} aria-label="Bloquear"><Lock size={16} /></IconButton>
                  </Tooltip>
                )}
                {c.activo && !!c.bloqueado_domicilio && (
                  <Tooltip title="Levantar el bloqueo">
                    <IconButton size="small" onClick={() => void accion(() => levantarBloqueoPasajero(c.id_pasajero), 'No se pudo levantar el bloqueo.')}
                      aria-label="Desbloquear"><LockOpen size={16} /></IconButton>
                  </Tooltip>
                )}
                {c.activo ? (
                  <Tooltip title="Dar de baja">
                    <IconButton size="small" onClick={() => { setErrorBaja(null); setABaja(c); }} aria-label="Dar de baja" sx={{ color: '#f87171' }}>
                      <UserX size={16} />
                    </IconButton>
                  </Tooltip>
                ) : (
                  <Button size="small" startIcon={<UserCheck size={15} />}
                    onClick={() => void accion(() => reactivarPasajero(c.id_pasajero), 'No se pudo reactivar al cliente.')}>
                    Reactivar
                  </Button>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      <EditarPasajeroDialog pasajero={editando} onClose={() => setEditando(null)} permitirNombre
        onGuardado={() => { setEditando(null); recargar(); }} />

      <ConfirmarBajaDialog
        open={!!aBaja} titulo={`¿Dar de baja a ${aBaja?.nombre_completo ?? ''}?`}
        detalles={[
          'El cliente deja de aparecer al buscar por RUT en Solicitudes.',
          'Su historial de viajes y reservas se conserva.',
          'Puedes reactivarlo cuando quieras desde esta pantalla.',
        ]}
        loading={procesando} error={errorBaja} onConfirmar={() => void confirmarBaja()} onClose={() => setABaja(null)}
      />
    </Box>
  );
}
