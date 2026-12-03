import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { MessageCircle } from 'lucide-react';
import { enlaceWhatsApp, mensajeCuentaBloqueada } from '../utils/whatsapp';

interface Props {
  /** Persona bloqueada; null deja el diálogo cerrado. */
  persona: { nombre: string; telefono: string | null | undefined } | null;
  onClose: () => void;
}

export default function AvisoBloqueoDialog({ persona, onClose }: Props) {
  const mensaje = persona ? mensajeCuentaBloqueada(persona.nombre) : '';
  const enlace = persona ? enlaceWhatsApp(persona.telefono, mensaje) : null;

  return (
    <Dialog open={persona !== null} onClose={onClose} maxWidth="xs" fullWidth slotProps={{ paper: { sx: { borderRadius: 4 } } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>Avisar el bloqueo</DialogTitle>
      <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Typography sx={{ fontSize: 13.5, color: 'text.secondary' }}>
          El correo sale solo al bloquear, si la persona tiene uno registrado en su cuenta. El WhatsApp
          se abre con el mensaje escrito y tienes que presionar Enviar.
        </Typography>
        <Box sx={{
          whiteSpace: 'pre-line', fontSize: 13, p: 1.5, borderRadius: 2,
          border: '1px solid', borderColor: 'divider',
        }}>
          {mensaje}
        </Box>
        {enlace ? (
          <Typography sx={{ fontSize: 13 }}>Teléfono registrado: {persona?.telefono}</Typography>
        ) : (
          <Alert severity="warning">
            {persona?.telefono
              ? `El teléfono registrado (${persona.telefono}) no sirve para WhatsApp. Corrígelo como celular de Chile (+569 y 8 dígitos).`
              : 'No tiene teléfono registrado, así que no se puede avisar por WhatsApp.'}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ p: 3, pt: 1, gap: 1 }}>
        <Button fullWidth variant="outlined" onClick={onClose} sx={{ color: 'text.secondary', borderColor: 'divider' }}>
          Cerrar
        </Button>
        {enlace && (
          <Button
            fullWidth variant="contained" color="success" startIcon={<MessageCircle size={16} />}
            href={enlace} target="_blank" rel="noopener noreferrer" onClick={onClose}
          >
            Avisar por WhatsApp
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
