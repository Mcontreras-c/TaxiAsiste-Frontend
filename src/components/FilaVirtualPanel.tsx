import { Avatar, Box, Chip, Typography } from '@mui/material';
import { colors } from '../theme';
import type { FilaBase } from '../types';
import { CUPOS_SALIDA, cuposDeSalida, separarFilas } from '../utils/filas';

const BLANCO_SUAVE = 'rgba(255,255,255,.55)';

const titulo = (texto: string, conteo: string) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
    <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#fff' }}>{texto}</Typography>
    <Typography sx={{ fontSize: 11, color: BLANCO_SUAVE }}>{conteo}</Typography>
  </Box>
);

function Fila({ f, etiqueta }: { f: FilaBase; etiqueta: { texto: string; verde: boolean } }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
      <Avatar sx={{
        width: 24, height: 24, fontSize: 11.5, fontWeight: 700, color: colors.ink,
        background: `linear-gradient(135deg, ${colors.accent300}, ${colors.accent600})`,
      }}>
        {f.posicion}
      </Avatar>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography sx={{ fontWeight: 700, fontSize: 12.5, fontFamily: 'Roboto Mono, monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: '#fff' }}>
          {f.patente}
        </Typography>
        <Typography sx={{ fontSize: 11, color: BLANCO_SUAVE, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {f.socio_nombre}
        </Typography>
      </Box>
      <Chip
        label={etiqueta.texto}
        size="small"
        sx={{
          flexShrink: 0, fontSize: 9.5, fontWeight: 700,
          bgcolor: etiqueta.verde ? 'rgba(47,158,94,.22)' : 'rgba(255,255,255,.08)',
          color: etiqueta.verde ? '#4ade80' : 'rgba(255,255,255,.5)',
        }}
      />
    </Box>
  );
}

/**
 * Las dos filas del sindicato, solo lectura: la salida del hospital (3 cupos) y la base (orden de llegada).
 * La membresia sale SIEMPRE de la fila del servidor, nunca de si el movil reporta GPS: el GPS solo
 * decora la fila de la base (punto verde = en linea).
 */
export default function FilaVirtualPanel({ fila, enLinea }: { fila: FilaBase[]; enLinea: (movil: number) => boolean }) {
  const { base, salida } = separarFilas(fila);
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {titulo('Salida del hospital', `${salida.length} de ${CUPOS_SALIDA}`)}
      {cuposDeSalida(salida).map((f, i) => f ? (
        <Fila key={f.id_fila} f={f} etiqueta={{ texto: f.confirmado ? 'EN SALIDA' : 'EN CAMINO', verde: !!f.confirmado }} />
      ) : (
        <Box key={`libre-${i}`} sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Avatar sx={{ width: 24, height: 24, fontSize: 11.5, bgcolor: 'transparent', border: '1px dashed rgba(255,255,255,.3)', color: BLANCO_SUAVE }}>
            {i + 1}
          </Avatar>
          <Typography sx={{ fontSize: 12, color: BLANCO_SUAVE }}>Cupo libre</Typography>
        </Box>
      ))}

      <Box sx={{ mt: 0.5 }}>{titulo('Fila base', `${base.length} ${base.length === 1 ? 'móvil' : 'móviles'}`)}</Box>
      {base.length === 0
        ? <Typography sx={{ fontSize: 12, color: BLANCO_SUAVE, textAlign: 'center', py: 1 }}>Sin móviles esperando en la base</Typography>
        : base.map(f => (
          <Fila key={f.id_fila} f={f} etiqueta={enLinea(f.movil) ? { texto: 'DISPONIBLE', verde: true } : { texto: 'SIN GPS', verde: false }} />
        ))}
    </Box>
  );
}
