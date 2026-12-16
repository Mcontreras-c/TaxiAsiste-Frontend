import { useEffect, useState } from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import { formatoHora } from '../utils/formatoFecha';
import { glassSx } from './vidrio';

/**
 * Hora actual en 24 h ("14:32") para la central: solo hora y minuto, sin icono ni texto. Mismo formato
 * que el resto del panel (formatoHora). Se guarda el texto y no la fecha: aunque se consulte cada
 * segundo, React solo vuelve a dibujar cuando cambia el minuto.
 */
export default function RelojWidget() {
  const [hora, setHora] = useState(() => formatoHora(new Date()));

  useEffect(() => {
    const id = setInterval(() => setHora(formatoHora(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <Card aria-label="Hora actual" sx={{ ...glassSx, borderRadius: 3, flex: '0 0 auto', pointerEvents: 'auto' }}>
      {/* minHeight 30: mismo alto que las otras tarjetas de estadisticas, que llevan un icono de 30 px. */}
      <CardContent sx={{ display: 'flex', alignItems: 'center', boxSizing: 'content-box', minHeight: 30, p: '10px 16px !important' }}>
        <Typography component="span" sx={{ fontSize: 19, fontWeight: 800, fontFamily: 'Roboto Mono, monospace', lineHeight: 1, color: '#fff' }}>
          {hora}
        </Typography>
      </CardContent>
    </Card>
  );
}
