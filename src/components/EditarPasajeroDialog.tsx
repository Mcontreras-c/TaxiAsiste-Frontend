import { useState } from 'react';
import {
  Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Typography,
} from '@mui/material';
import { Pencil, X } from 'lucide-react';
import { editarPasajero } from '../api/solicitudes';
import { detalleDeError } from '../utils/errores';
import type { Pasajero } from '../types';
import { colors } from '../theme';
import { CampoTelefono } from './campos';
import {
  ERROR_TELEFONO_PASAJERO, formatearRut, limpiarDireccion, limpiarNombre, nombreValido, telefonoPasajeroInicial,
  telefonoPasajeroParaEnviar, telefonoPasajeroValido,
} from '../utils/campos';

interface Props {
  pasajero: Pasajero | null;
  onClose: () => void;
  onGuardado: (p: Pasajero) => void;
  /**
   * Muestra y permite cambiar nombre y apellido. Solo la pantalla Clientes (Administrador) lo
   * activa; al registrar una solicitud el dialogo solo tiene telefono y domicilio.
   */
  permitirNombre?: boolean;
}

// Corrige los datos de un pasajero ya registrado. Telefono y domicilio habitual siempre; nombre y
// apellido solo con `permitirNombre`. El RUT no se edita: es la clave que identifica al cliente.
export default function EditarPasajeroDialog({ pasajero, onClose, onGuardado, permitirNombre = false }: Props) {
  return (
    <Dialog open={!!pasajero} onClose={onClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
      {/* key: cada pasajero abre un formulario nuevo, con sus datos de partida */}
      {pasajero && (
        <Formulario
          key={pasajero.id_pasajero} pasajero={pasajero} onClose={onClose} onGuardado={onGuardado}
          permitirNombre={permitirNombre}
        />
      )}
    </Dialog>
  );
}

function Formulario({ pasajero, onClose, onGuardado, permitirNombre }: Omit<Props, 'pasajero' | 'permitirNombre'> & { pasajero: Pasajero; permitirNombre: boolean }) {
  const [form, setForm] = useState({
    nombre: pasajero.nombre, apellido: pasajero.apellido,
    telefono: telefonoPasajeroInicial(pasajero.telefono), direccion_frecuente: pasajero.direccion_frecuente ?? '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const guardar = async () => {
    if (permitirNombre && (!form.nombre.trim() || !form.apellido.trim())) { setError('El nombre y el apellido son obligatorios.'); return; }
    if (permitirNombre && ((form.nombre !== pasajero.nombre && !nombreValido(form.nombre))
      || (form.apellido !== pasajero.apellido && !nombreValido(form.apellido)))) {
      setError('Nombre y apellido deben tener al menos 2 letras.'); return;
    }
    if (form.telefono !== telefonoPasajeroInicial(pasajero.telefono) && !telefonoPasajeroValido(form.telefono)) {
      setError(ERROR_TELEFONO_PASAJERO); return;
    }
    setSaving(true); setError(null);
    try {
      const actualizado = await editarPasajero(pasajero.id_pasajero, {
        // Sin permiso, el nombre ni siquiera se envia.
        ...(permitirNombre ? { nombre: form.nombre.trim(), apellido: form.apellido.trim() } : {}),
        telefono: telefonoPasajeroParaEnviar(form.telefono), direccion_frecuente: form.direccion_frecuente.trim() || null,
      });
      onGuardado(actualizado);
    } catch (err) {
      setError(detalleDeError(err, 'No se pudo guardar el pasajero.'));
    } finally { setSaving(false); }
  };

  return (
    <>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Pencil size={18} color={colors.accent500} />
          <Box>
            <Typography sx={{ fontWeight: 700, fontSize: 17, lineHeight: 1.2 }}>Editar pasajero</Typography>
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              {permitirNombre ? '' : `${pasajero.nombre} ${pasajero.apellido} · `}RUT {formatearRut(pasajero.rut)}
            </Typography>
          </Box>
        </Box>
        <IconButton size="small" onClick={onClose} disabled={saving} aria-label="Cerrar"><X size={18} /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, pt: '8px !important' }}>
        {permitirNombre && (
          <Box sx={{ display: 'flex', gap: 1.25 }}>
            <TextField size="small" label="Nombre" sx={{ flex: 1 }} value={form.nombre}
              onChange={e => setForm(f => ({ ...f, nombre: limpiarNombre(e.target.value) }))} />
            <TextField size="small" label="Apellido" sx={{ flex: 1 }} value={form.apellido}
              onChange={e => setForm(f => ({ ...f, apellido: limpiarNombre(e.target.value) }))} />
          </Box>
        )}
        <CampoTelefono size="small" fullWidth permiteFijo label="Teléfono de contacto" value={form.telefono}
          onChange={telefono => setForm(f => ({ ...f, telefono }))} />
        <TextField size="small" fullWidth label="Domicilio habitual (opcional)" value={form.direccion_frecuente}
          onChange={e => setForm(f => ({ ...f, direccion_frecuente: limpiarDireccion(e.target.value) }))} />
        {error && <Alert severity="error" sx={{ fontSize: 12.5 }}>{error}</Alert>}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={saving} sx={{ color: 'text.secondary' }}>Cancelar</Button>
        <Button variant="contained" onClick={() => void guardar()} disabled={saving}
          sx={{ color: colors.ink, background: `linear-gradient(135deg, ${colors.accent300}, ${colors.accent500})` }}>
          {saving ? 'Guardando...' : 'Guardar'}
        </Button>
      </DialogActions>
    </>
  );
}
