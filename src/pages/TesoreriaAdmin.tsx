import { useEffect, useState } from 'react';
import {
  Box, Typography, Chip, IconButton, Alert, CircularProgress, Card, CardContent,
  Table, TableHead, TableRow, TableCell, TableBody, Button,
} from '@mui/material';
import { DollarSign, RefreshCw, TrendingUp, TrendingDown, Wallet, Info, Landmark, ChevronLeft, ChevronRight, BookOpen, Download } from 'lucide-react';
import { getMovimientos, getBalance, getResumenMensual, type TesoreriaMovimiento, type Balance, type ResumenMensual } from '../api/tesoreria';
import { exportarAExcel } from '../utils/exportarExcel';
import { conInicialMayuscula, formatoDia } from '../utils/formatoFecha';

const TIPO_STYLE = {
  INGRESO: { bg: 'rgba(52,211,153,.14)', fg: '#34d399' },
  EGRESO:  { bg: 'rgba(248,113,113,.14)', fg: '#f87171' },
};

const CATEGORIA_LABEL: Record<string, string> = {
  CUOTA:             'Cuota',
  MULTA:             'Multa',
  GASTO_OPERACIONAL: 'Gasto Operacional',
  OTRO:              'Otro',
};

function ResumenCard({
  icon, tone, label, value,
}: { icon: React.ReactNode; tone: { bg: string; fg: string }; label: string; value: string }) {
  return (
    <Card sx={{ borderRadius: 999, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
      <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, py: '14px !important', px: '20px !important' }}>
        <Box sx={{ p: 1.5, borderRadius: '50%', bgcolor: tone.bg, color: tone.fg, display: 'flex', flexShrink: 0 }}>{icon}</Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.35 }}>{label}</Typography>
          <Typography sx={{ fontSize: 20, fontWeight: 700, color: tone.fg, fontFamily: 'Roboto Mono, monospace' }}>{value}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

function hoyMes() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function mesLabel(m: string) {
  const [y, mm] = m.split('-');
  return new Date(Number(y), Number(mm) - 1, 1).toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });
}
function prevMes(m: string) {
  const [y, mm] = m.split('-').map(Number);
  const d = new Date(y, mm - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
function nextMes(m: string) {
  const [y, mm] = m.split('-').map(Number);
  const d = new Date(y, mm, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export default function TesoreriaAdmin() {
  const [movimientos, setMovimientos] = useState<TesoreriaMovimiento[]>([]);
  const [balance, setBalance]         = useState<Balance | null>(null);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);
  const [mes, setMes]                 = useState(hoyMes());
  const [resumenMes, setResumenMes]   = useState<ResumenMensual | null>(null);

  const load = async () => {
    setLoading(true); setError(null);
    try {
      const [m, b] = await Promise.all([getMovimientos(), getBalance()]);
      setMovimientos(m);
      setBalance(b);
    } catch {
      setError('No se pudo cargar la tesorería.');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    getResumenMensual(mes).then(setResumenMes).catch(() => setResumenMes(null));
  }, [mes]);

  const exportar = () => {
    exportarAExcel('TaxiAsiste_Tesoreria', [{
      nombre: 'Movimientos',
      columnas: [
        { header: 'Fecha', key: 'fecha', width: 14 },
        { header: 'Tipo', key: 'tipo', width: 12 },
        { header: 'Categoría', key: 'categoria', width: 18 },
        { header: 'Descripción', key: 'descripcion', width: 36 },
        { header: 'Registrado por', key: 'usuario', width: 18 },
        { header: 'Monto', key: 'monto', width: 14 },
      ],
      filas: movimientos.map(m => ({
        fecha: formatoDia(m.fecha),
        tipo: m.tipo,
        categoria: CATEGORIA_LABEL[m.categoria] ?? m.categoria,
        descripcion: m.descripcion,
        usuario: m.usuario_nombre ?? '—',
        monto: Number(m.monto),
      })),
    }]);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <DollarSign size={22} color="rgba(255,255,255,.92)" />
          <Typography variant="h1" sx={{ fontSize: 24, fontWeight: 700, color: '#ffffff' }}>Tesorería</Typography>
          <Chip label="Solo consulta" size="small" sx={{ bgcolor: 'rgba(96,165,250,.14)', color: '#60a5fa', fontWeight: 700 }} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" size="small" startIcon={<Download size={14} />} onClick={exportar}
            sx={{ color: 'text.secondary', borderColor: 'rgba(20,17,11,.18)' }}>
            Exportar
          </Button>
          <IconButton onClick={load} sx={{ color: 'text.secondary' }}><RefreshCw size={16} /></IconButton>
        </Box>
      </Box>

      <Alert severity="info" icon={<Info size={18} />}>
        Estás viendo la tesorería en modo <strong>solo lectura</strong>. Para registrar ingresos, egresos
        o pagos de cuotas, coordina con el <strong>Tesorero</strong>.
      </Alert>

      {error && <Alert severity="error" onClose={load}>{error}</Alert>}

      {balance && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: { xs: 1.25, sm: 2 } }}>
          <ResumenCard icon={<TrendingUp size={19} />} tone={{ bg: 'rgba(52,211,153,.14)', fg: '#34d399' }} label="Ingresos" value={`$${balance.ingresos.toLocaleString('es-CL')}`} />
          <ResumenCard icon={<TrendingDown size={19} />} tone={{ bg: 'rgba(248,113,113,.14)', fg: '#f87171' }} label="Egresos" value={`$${balance.egresos.toLocaleString('es-CL')}`} />
          <ResumenCard
            icon={<Wallet size={19} />}
            tone={balance.balance >= 0 ? { bg: 'rgba(96,165,250,.14)', fg: '#60a5fa' } : { bg: 'rgba(251,146,60,.14)', fg: '#fb923c' }}
            label="Balance" value={`$${balance.balance.toLocaleString('es-CL')}`}
          />
        </Box>
      )}

      <Card sx={{ borderRadius: 4 }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Card sx={{ borderRadius: 999, boxShadow: 'none', border: '1px solid', borderColor: 'divider' }}>
            <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: '8px !important' }}>
              <IconButton size="small" onClick={() => setMes(prevMes(mes))}><ChevronLeft size={17} /></IconButton>
              <Typography sx={{ fontWeight: 700, fontSize: 14, textAlign: 'center' }}>Resumen de caja — {conInicialMayuscula(mesLabel(mes))}</Typography>
              <IconButton size="small" onClick={() => setMes(nextMes(mes))}><ChevronRight size={17} /></IconButton>
            </CardContent>
          </Card>
          {resumenMes && (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2,1fr)', lg: 'repeat(4,1fr)' }, gap: { xs: 1.25, sm: 2 } }}>
              <ResumenCard icon={<Landmark size={19} />} tone={{ bg: 'rgba(255,255,255,.07)', fg: 'rgba(255,255,255,.70)' }} label="Caja mes anterior" value={`$${resumenMes.caja_anterior.toLocaleString('es-CL')}`} />
              <ResumenCard icon={<TrendingUp size={19} />} tone={{ bg: 'rgba(52,211,153,.14)', fg: '#34d399' }} label="Ganancias del mes" value={`$${resumenMes.ingresos_mes.toLocaleString('es-CL')}`} />
              <ResumenCard icon={<TrendingDown size={19} />} tone={{ bg: 'rgba(248,113,113,.14)', fg: '#f87171' }} label="Gastos del mes" value={`$${resumenMes.egresos_mes.toLocaleString('es-CL')}`} />
              <ResumenCard
                icon={<Wallet size={19} />}
                tone={resumenMes.total_caja >= 0 ? { bg: 'rgba(96,165,250,.14)', fg: '#60a5fa' } : { bg: 'rgba(251,146,60,.14)', fg: '#fb923c' }}
                label="Total caja actual" value={`$${resumenMes.total_caja.toLocaleString('es-CL')}`}
              />
            </Box>
          )}
        </CardContent>
      </Card>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8, color: 'text.secondary' }}>
          <CircularProgress size={22} sx={{ mr: 1.5 }} /> Cargando...
        </Box>
      ) : (
        <Box sx={{ bgcolor: 'background.paper', borderRadius: 4, overflow: 'hidden', border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ px: 2.5, py: 1.75, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography sx={{ fontSize: 13, fontWeight: 700, color: 'text.secondary' }}>Historial de Movimientos Actuales</Typography>
          </Box>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {['Fecha', 'Tipo', 'Categoría', 'Descripción', 'Registrado por', 'Monto'].map(h => (
                    <TableCell key={h} sx={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'text.secondary' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {movimientos.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} sx={{ textAlign: 'center', py: 6, border: 'none' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        <BookOpen size={32} color="rgba(255,255,255,.35)" strokeWidth={1.5} />
                        <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>Aún no hay movimientos registrados.</Typography>
                        <Typography sx={{ fontSize: 12, color: 'rgba(255,255,255,.55)' }}>Los nuevos ingresos y egresos aparecerán aquí.</Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : movimientos.map(m => (
                  <TableRow key={m.id_movimiento} hover>
                    <TableCell sx={{ fontSize: 12, color: 'text.secondary', whiteSpace: 'nowrap' }}>{formatoDia(m.fecha)}</TableCell>
                    <TableCell>
                      <Chip label={m.tipo} size="small" sx={{ bgcolor: TIPO_STYLE[m.tipo].bg, color: TIPO_STYLE[m.tipo].fg, fontWeight: 700, fontSize: 10.5 }} />
                    </TableCell>
                    <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>{CATEGORIA_LABEL[m.categoria]}</TableCell>
                    <TableCell sx={{ fontSize: 13, minWidth: 220 }}>{m.descripcion}</TableCell>
                    <TableCell sx={{ fontSize: 13, color: 'text.secondary' }}>{m.usuario_nombre ?? '—'}</TableCell>
                    <TableCell sx={{ fontSize: 13, fontWeight: 700, fontFamily: 'Roboto Mono, monospace', color: m.tipo === 'INGRESO' ? '#34d399' : '#f87171' }}>
                      {m.tipo === 'EGRESO' ? '-' : '+'}${Number(m.monto).toLocaleString('es-CL')}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Box>
      )}
    </Box>
  );
}
