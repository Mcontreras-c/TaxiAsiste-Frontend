import { useEffect, useState } from 'react';
import { Box, Typography, Card, CardContent, CircularProgress, Tooltip } from '@mui/material';
import {
  MapPin, Sun, Cloud, CloudDrizzle, CloudRain, CloudSnow, CloudLightning, CloudFog,
} from 'lucide-react';
import { getClimaSantiago, descripcionClima, type ClimaSantiago } from '../api/clima';
import { glassSx } from './vidrio';

function IconoClima({ codigo, size = 26 }: { codigo: number; size?: number }) {
  if (codigo === 0) return <Sun size={size} color="#fbbf24" />;
  if ([1, 2, 3].includes(codigo)) return <Cloud size={size} color="rgba(255,255,255,.5)" />;
  if ([45, 48].includes(codigo)) return <CloudFog size={size} color="rgba(255,255,255,.5)" />;
  if ([51, 53, 55, 56, 57].includes(codigo)) return <CloudDrizzle size={size} color="#60a5fa" />;
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(codigo)) return <CloudRain size={size} color="#60a5fa" />;
  if ([71, 73, 75, 77, 85, 86].includes(codigo)) return <CloudSnow size={size} color="#93c5fd" />;
  if ([95, 96, 99].includes(codigo)) return <CloudLightning size={size} color="#c084fc" />;
  return <Cloud size={size} color="rgba(255,255,255,.5)" />;
}

// Version de una sola linea, del mismo alto que las tarjetas de estadisticas (moviles en linea, hora):
// icono + temperatura + descripcion. Las proximas horas salen al pasar el mouse (o con el foco).
function ClimaCompacto({ clima, error }: { clima: ClimaSantiago | null; error: boolean }) {
  const proximas = clima?.proximasHoras ?? [];
  const detalle = clima && (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75, py: 0.25 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'rgba(255,255,255,.75)' }}>
        <MapPin size={12} />
        <Typography sx={{ fontSize: 11.5, fontWeight: 600 }}>Santiago, CL</Typography>
      </Box>
      {proximas.length > 0 && (
        <Box sx={{ display: 'flex', gap: 1.75 }}>
          {proximas.map(h => (
            <Box key={h.hora} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
              <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,.7)' }}>{h.hora}</Typography>
              <IconoClima codigo={h.codigo} size={16} />
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#fff' }}>{h.temperatura}°</Typography>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );

  return (
    <Tooltip arrow placement="bottom-start" title={detalle || ''}>
      <Card tabIndex={0} aria-label="Clima en Santiago" sx={{ ...glassSx, borderRadius: 3, flex: '0 0 auto', pointerEvents: 'auto' }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 1.25, p: '10px 14px !important' }}>
          {error ? (
            <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>Clima no disponible</Typography>
          ) : !clima ? (
            <>
              <CircularProgress size={15} sx={{ color: '#fff' }} />
              <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>Cargando clima...</Typography>
            </>
          ) : (
            <>
              <Box sx={{
                width: 30, height: 30, borderRadius: 2.5, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                bgcolor: 'rgba(255,255,255,.08)',
              }}>
                <IconoClima codigo={clima.codigo} size={19} />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, minWidth: 0 }}>
                <Typography component="span" sx={{ fontSize: 19, fontWeight: 800, fontFamily: 'Roboto Mono, monospace', lineHeight: 1, color: '#fff' }}>
                  {clima.temperatura}°C
                </Typography>
                <Typography component="span" sx={{ fontSize: 11.5, color: 'rgba(255,255,255,.6)', whiteSpace: 'nowrap' }}>
                  {descripcionClima(clima.codigo)}
                </Typography>
              </Box>
            </>
          )}
        </CardContent>
      </Card>
    </Tooltip>
  );
}

export default function ClimaWidget({ oscuro = false, compacto = false }: { oscuro?: boolean; compacto?: boolean }) {
  const [clima, setClima] = useState<ClimaSantiago | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vivo = true;
    const cargar = () => {
      getClimaSantiago()
        .then(c => { if (vivo) { setClima(c); setError(false); } })
        .catch(() => { if (vivo) setError(true); });
    };
    cargar();
    // El clima no cambia rapido -- cada 15 min es mas que suficiente y evita
    // gastar cuota de la API sin necesidad.
    const id = setInterval(cargar, 15 * 60 * 1000);
    return () => { vivo = false; clearInterval(id); };
  }, []);

  if (compacto) return <ClimaCompacto clima={clima} error={error} />;

  const colorTexto = oscuro ? 'rgba(255,255,255,.6)' : 'text.secondary';
  const colorValor = oscuro ? '#fff' : '#ffffff';

  return (
    <Card sx={oscuro ? {
      borderRadius: 4, bgcolor: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.12)',
      backdropFilter: 'blur(14px)', boxShadow: 'none',
    } : { borderRadius: 4 }}>
      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: colorTexto }}>
          <MapPin size={13} />
          <Typography sx={{ fontSize: 12, fontWeight: 600 }}>Santiago, CL</Typography>
        </Box>

        {error ? (
          <Typography sx={{ fontSize: 12, color: colorTexto }}>Clima no disponible</Typography>
        ) : !clima ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
            <CircularProgress size={15} sx={{ color: oscuro ? '#fff' : undefined }} />
            <Typography sx={{ fontSize: 12, color: colorTexto }}>Cargando clima...</Typography>
          </Box>
        ) : (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <IconoClima codigo={clima.codigo} />
              <Box>
                <Typography sx={{ fontSize: 26, fontWeight: 800, lineHeight: 1, color: colorValor }}>
                  {clima.temperatura}°C
                </Typography>
                <Typography sx={{ fontSize: 11.5, color: colorTexto }}>
                  {descripcionClima(clima.codigo)}
                </Typography>
              </Box>
            </Box>

            {clima.proximasHoras.length > 0 && (
              <Box sx={{
                display: 'flex', justifyContent: 'space-between', pt: 1.25,
                borderTop: '1px solid', borderColor: oscuro ? 'rgba(255,255,255,.12)' : 'divider',
              }}>
                {clima.proximasHoras.map(h => (
                  <Box key={h.hora} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.4 }}>
                    <Typography sx={{ fontSize: 10.5, color: colorTexto }}>{h.hora}</Typography>
                    <IconoClima codigo={h.codigo} size={16} />
                    <Typography sx={{ fontSize: 11, fontWeight: 700, color: colorValor }}>{h.temperatura}°</Typography>
                  </Box>
                ))}
              </Box>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
