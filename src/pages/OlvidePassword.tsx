import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Typography, TextField, Button, Alert, InputAdornment, IconButton, Link } from '@mui/material';
import MailIcon from '@mui/icons-material/Mail';
import LockIcon from '@mui/icons-material/Lock';
import VpnKeyIcon from '@mui/icons-material/VpnKey';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import logo from '../assets/logo.jpg';
import taxiHero from '../assets/taxiasiste.webp';
import { olvidePassword, restablecerPassword } from '../api/usuarios';
import {
  PASSWORD_MAX_LEN, codigoValido, emailValido, errorPassword, limpiarCodigo, limpiarEmail, limpiarPassword,
} from '../utils/campos';
import { detalleDeError } from '../utils/errores';

type Paso = 'correo' | 'codigo' | 'listo';

const BLANCO_SUAVE = 'rgba(255,255,255,.7)';
const estiloCampo = {
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,.3)' },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,.5)' },
};
const estiloEnlace = {
  display: 'flex', alignItems: 'center', gap: 0.75, fontSize: 13.5, justifyContent: 'center',
  color: 'rgba(255,255,255,.75)', textDecoration: 'none', cursor: 'pointer',
};

/** Parte común de los campos: icono a la izquierda, texto blanco sobre el vidrio oscuro. */
function ranuras(icono: React.ReactNode, derecha?: React.ReactNode, htmlInput?: Record<string, unknown>) {
  return {
    input: {
      startAdornment: <InputAdornment position="start">{icono}</InputAdornment>,
      endAdornment: derecha ? <InputAdornment position="end">{derecha}</InputAdornment> : undefined,
      sx: { color: '#fff' },
    },
    htmlInput,
    inputLabel: { sx: { color: 'rgba(255,255,255,.75)' } },
  };
}

export default function OlvidePassword() {
  const [paso, setPaso]         = useState<Paso>('correo');
  const [email, setEmail]       = useState('');
  const [codigo, setCodigo]     = useState('');
  const [nueva, setNueva]       = useState('');
  const [repetir, setRepetir]   = useState('');
  const [ver, setVer]           = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso]       = useState<string | null>(null);
  const [error, setError]       = useState<string | null>(null);

  const irAlPaso = (p: Paso) => { setPaso(p); setError(null); setAviso(null); };

  // Paso 1: pide el código. El servidor responde lo mismo exista o no el correo.
  const pedirCodigo = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!emailValido(email)) return setError('Ingresa un correo válido.');
    setEnviando(true);
    try {
      const r = await olvidePassword(email);
      setPaso('codigo');
      setAviso(r.detail);
    } catch (err) {
      setError(detalleDeError(err, 'No se pudo enviar. Revisa tu conexión e intenta de nuevo.'));
    } finally {
      setEnviando(false);
    }
  };

  // Paso 2: con el código del correo se elige la contraseña nueva.
  const cambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!emailValido(email)) return setError('Ingresa el correo de tu cuenta.');
    if (!codigoValido(codigo)) return setError('El código tiene 8 caracteres (por ejemplo ABCD-EFGH).');
    const motivo = errorPassword(nueva);
    if (motivo) return setError(motivo);
    if (nueva !== repetir) return setError('La nueva contraseña no coincide en ambos campos.');
    setEnviando(true);
    try {
      await restablecerPassword(email, codigo, nueva);
      setCodigo(''); setNueva(''); setRepetir('');
      irAlPaso('listo');
    } catch (err) {
      setError(detalleDeError(err, 'No se pudo cambiar la contraseña. Intenta de nuevo.'));
    } finally {
      setEnviando(false);
    }
  };

  const ojito = (
    <IconButton
      onClick={() => setVer(v => !v)} edge="end" size="small"
      aria-label={ver ? 'Ocultar contraseña' : 'Mostrar contraseña'} sx={{ color: 'rgba(255,255,255,.75)' }}
    >
      {ver ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
    </IconButton>
  );

  const volver = (
    <Link component={RouterLink} to="/login" sx={estiloEnlace}>
      <ArrowBackIcon fontSize="small" /> Volver a iniciar sesión
    </Link>
  );

  const campoCorreo = (
    <TextField
      label="Correo" placeholder="tu@correo.cl" fullWidth
      value={email} onChange={e => setEmail(limpiarEmail(e.target.value))}
      slotProps={ranuras(<MailIcon fontSize="small" sx={{ color: BLANCO_SUAVE }} />, undefined,
        { inputMode: 'email', autoCapitalize: 'none', spellCheck: false, autoComplete: 'email' })}
      sx={estiloCampo}
    />
  );

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2 }}>
      <Box
        component="img" src={taxiHero} alt=""
        sx={{ position: 'fixed', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 0 }}
      />
      <Box sx={{
        position: 'fixed', inset: 0, zIndex: 1,
        background: 'linear-gradient(160deg, rgba(0,0,0,.55) 0%, rgba(0,20,40,.55) 55%, rgba(0,0,0,.65) 100%)',
      }} />

      <Box sx={{
        position: 'fixed', top: { xs: 20, sm: 28 }, right: { xs: 20, sm: 28 }, zIndex: 2,
        display: 'flex', alignItems: 'center', gap: 0.75, opacity: 0.85,
      }}>
        <Box component="img" src={logo} alt="TaxiAsiste" sx={{ height: 20, borderRadius: 0.5 }} />
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#fff' }}>TaxiAsiste</Typography>
      </Box>

      <Box sx={{
        position: 'relative', zIndex: 2, width: '100%', maxWidth: 420,
        borderRadius: 5, p: { xs: 3.5, sm: 5 },
        backgroundColor: 'rgba(255,255,255,.14)',
        backdropFilter: 'blur(22px) saturate(160%)',
        WebkitBackdropFilter: 'blur(22px) saturate(160%)',
        border: '1px solid rgba(255,255,255,.25)',
        boxShadow: '0 20px 60px rgba(0,0,0,.35)',
        display: 'flex', flexDirection: 'column', gap: 3,
      }}>
        <Box>
          <Typography sx={{
            fontSize: 12.5, fontWeight: 800, color: 'primary.main',
            textTransform: 'uppercase', letterSpacing: '.08em', mb: 0.75,
          }}>
            Agrupación de Taxistas — Cerro Navia · Félix Bulnes
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff' }}>
            Recuperar contraseña
          </Typography>
        </Box>

        {paso === 'listo' && (
          <>
            <Alert severity="success">Contraseña actualizada. Ya puedes ingresar con la nueva.</Alert>
            <Button component={RouterLink} to="/login" variant="contained" color="primary" fullWidth size="large" sx={{ py: 1.4, fontSize: 15.5 }}>
              Ir a iniciar sesión
            </Button>
          </>
        )}

        {paso === 'correo' && (
          <Box component="form" onSubmit={pedirCodigo} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <Typography sx={{ fontSize: 13.5, color: 'rgba(255,255,255,.8)' }}>
              Ingresa el correo con el que te registraron. Si existe una cuenta con ese correo,
              te enviaremos un código para crear una contraseña nueva.
            </Typography>
            {campoCorreo}
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" disabled={enviando} variant="contained" color="primary" fullWidth size="large" sx={{ py: 1.4, fontSize: 15.5 }}>
              {enviando ? 'Enviando...' : 'Enviar código'}
            </Button>
            <Link component="button" type="button" onClick={() => irAlPaso('codigo')} sx={estiloEnlace}>
              Ya tengo un código
            </Link>
            {volver}
          </Box>
        )}

        {paso === 'codigo' && (
          <Box component="form" onSubmit={cambiarPassword} noValidate sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {aviso ? <Alert severity="info">{aviso}</Alert> : null}
            <Typography sx={{ fontSize: 13.5, color: 'rgba(255,255,255,.8)' }}>
              Escribe el código que te llegó por correo (vale unos 15 minutos) y elige tu contraseña nueva.
              Si no llega, revisa la carpeta de spam o vuelve a pedirlo en unos minutos.
            </Typography>
            {campoCorreo}
            <TextField
              label="Código" placeholder="ABCD-EFGH" fullWidth
              value={codigo} onChange={e => setCodigo(limpiarCodigo(e.target.value))}
              slotProps={ranuras(<VpnKeyIcon fontSize="small" sx={{ color: BLANCO_SUAVE }} />, undefined,
                // Sin maxLength: el límite del navegador cortaría un código pegado con separadores antes de limpiarlo.
                { autoCapitalize: 'characters', autoComplete: 'one-time-code', spellCheck: false })}
              sx={estiloCampo}
            />
            <TextField
              label="Nueva contraseña" type={ver ? 'text' : 'password'} fullWidth autoComplete="new-password"
              value={nueva} onChange={e => setNueva(limpiarPassword(e.target.value))}
              helperText="Mínimo 8 caracteres, con letras y números."
              slotProps={{
                ...ranuras(<LockIcon fontSize="small" sx={{ color: BLANCO_SUAVE }} />, ojito, { maxLength: PASSWORD_MAX_LEN }),
                formHelperText: { sx: { color: 'rgba(255,255,255,.65)' } },
              }}
              sx={estiloCampo}
            />
            <TextField
              label="Repetir nueva contraseña" type={ver ? 'text' : 'password'} fullWidth autoComplete="new-password"
              value={repetir} onChange={e => setRepetir(limpiarPassword(e.target.value))}
              slotProps={ranuras(<LockIcon fontSize="small" sx={{ color: BLANCO_SUAVE }} />, undefined, { maxLength: PASSWORD_MAX_LEN })}
              sx={estiloCampo}
            />
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" disabled={enviando} variant="contained" color="primary" fullWidth size="large" sx={{ py: 1.4, fontSize: 15.5 }}>
              {enviando ? 'Guardando...' : 'Cambiar contraseña'}
            </Button>
            <Link component="button" type="button" onClick={() => irAlPaso('correo')} sx={estiloEnlace}>
              Pedir un código nuevo
            </Link>
            {volver}
          </Box>
        )}
      </Box>
    </Box>
  );
}
