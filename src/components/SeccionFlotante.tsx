import type { ReactNode } from 'react';
import { Box, ButtonBase, Chip, Typography } from '@mui/material';
import { ChevronDown } from 'lucide-react';
import { colors } from '../theme';

interface Props {
  /** Identificador estable: enlaza el boton con su contenido para lectores de pantalla. */
  id: string;
  titulo: string;
  icono: ReactNode;
  /** Fondo (degradado o color) del recuadro del icono. */
  fondoIcono: string;
  contador: number;
  colorContador: { bg: string; fg: string };
  abierta: boolean;
  onAlternar: () => void;
  /** Resalta el contador con un pulso (entro algo nuevo mientras la seccion esta cerrada). */
  novedad?: boolean;
  /** Borde rojo: hay algo que requiere accion de Central (por ejemplo una reserva sin conductor). */
  urgente?: boolean;
  /** Texto cuando la seccion esta abierta y no hay nada que mostrar. */
  textoVacio: string;
  children?: ReactNode;
}

/**
 * Seccion plegable que flota sobre el mapa. Cerrada es solo una tarjeta con titulo y contador (casi
 * no tapa el mapa); al pulsarla se despliega su contenido, que hace scroll por dentro cuando no
 * cabe. Pensada para ir en una columna flex con altura fija: la abierta se encoge y no empuja
 * a las demas fuera de la pantalla.
 */
export default function SeccionFlotante({
  id, titulo, icono, fondoIcono, contador, colorContador, abierta, onAlternar, novedad = false, urgente = false,
  textoVacio, children,
}: Props) {
  const idPanel = `seccion-${id}`;

  return (
    <Box sx={{
      pointerEvents: 'auto', display: 'flex', flexDirection: 'column', minHeight: 0,
      flex: abierta ? '0 1 auto' : '0 0 auto',
      borderRadius: 3.5, overflow: 'hidden',
      bgcolor: 'rgba(15,23,42,.78)',
      border: '1px solid', borderColor: urgente ? '#c0392b' : abierta ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.1)',
      backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      boxShadow: '0 8px 24px rgba(0,0,0,.35)',
      transition: 'border-color .2s ease',
    }}>
      <ButtonBase
        onClick={onAlternar}
        aria-expanded={abierta}
        aria-controls={idPanel}
        sx={{
          display: 'flex', alignItems: 'center', gap: 1.25, width: '100%', px: 1.5, py: 1.1,
          textAlign: 'left', flexShrink: 0,
          '&:hover': { bgcolor: 'rgba(255,255,255,.06)' },
          '&.Mui-focusVisible': { outline: `2px solid ${colors.accent500}`, outlineOffset: -2 },
        }}
      >
        <Box sx={{
          width: 28, height: 28, borderRadius: 2, flexShrink: 0, background: fondoIcono, color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {icono}
        </Box>
        <Typography sx={{ flex: 1, minWidth: 0, fontSize: 13, fontWeight: 700, color: '#fff' }}>{titulo}</Typography>
        <Chip
          label={contador}
          size="small"
          sx={{
            bgcolor: colorContador.bg, color: colorContador.fg, fontWeight: 800, height: 22, fontSize: 12, minWidth: 28,
            '@keyframes pulsoNovedad': {
              '0%': { boxShadow: '0 0 0 0 rgba(255,255,255,.6)' },
              '70%': { boxShadow: '0 0 0 9px rgba(255,255,255,0)' },
              '100%': { boxShadow: '0 0 0 0 rgba(255,255,255,0)' },
            },
            animation: novedad ? 'pulsoNovedad 1.2s ease-out infinite' : 'none',
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        />
        <ChevronDown
          size={16} color="rgba(255,255,255,.65)"
          style={{ flexShrink: 0, transform: abierta ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }}
        />
      </ButtonBase>

      {abierta && (
        <Box
          id={idPanel} role="region" aria-label={titulo}
          sx={{
            borderTop: '1px solid rgba(255,255,255,.08)', p: 1, minHeight: 0, flex: '1 1 auto', overflowY: 'auto',
            display: 'flex', flexDirection: 'column', gap: 1,
            '@keyframes abrirSeccion': { from: { opacity: 0, transform: 'translateY(-4px)' }, to: { opacity: 1, transform: 'none' } },
            animation: 'abrirSeccion .18s ease-out',
            '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
          }}
        >
          {contador === 0 && !children
            ? <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,.55)', textAlign: 'center', py: 1.5 }}>{textoVacio}</Typography>
            : children}
        </Box>
      )}
    </Box>
  );
}
