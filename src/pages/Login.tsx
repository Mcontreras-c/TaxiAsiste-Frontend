import { useEffect, useState } from 'react';
import { HOME_POR_ROL, type Rol } from '../config/permisos';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box, TextField, Button, Alert, InputAdornment, IconButton, Link, Checkbox, FormControlLabel,
} from '@mui/material';
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PantallaIngreso from '../components/ingreso/PantallaIngreso';
import { estiloBoton, estiloCampo } from '../components/ingreso/estilos';
import { useAuthStore } from '../store/authStore';
import { limpiarPassword, limpiarUsername } from '../utils/campos';

const schema = z.object({
  username: z.string().trim().min(1, 'Usuario requerido').max(30, 'Máximo 30 caracteres'),
  password: z.string().min(1, 'Contraseña requerida').max(128, 'Máximo 128 caracteres'),
});

type FormData = z.infer<typeof schema>;

/** "Recordarme" guarda solo el nombre de usuario en este equipo; la contraseña nunca. */
const CLAVE_RECORDADO = 'taxiasiste-usuario-recordado';

const estiloEtiqueta = { display: 'block', mb: 0.75, fontSize: 15, fontWeight: 500 };
const GRIS = { color: 'rgba(255,255,255,.6)' };

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error, aviso, isAuthenticated, usuario } = useAuthStore();
  const [verPassword, setVerPassword] = useState(false);
  const [recordado] = useState(() => localStorage.getItem(CLAVE_RECORDADO) ?? '');
  const [recordar, setRecordar] = useState(recordado !== '');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: recordado, password: '' },
  });

  const { ref: refUsuario, ...campoUsuario } = register('username');
  const { ref: refClave, ...campoClave } = register('password');

  useEffect(() => {
    if (isAuthenticated && usuario) {
      navigate(HOME_POR_ROL[usuario.rol as Rol] ?? '/solicitudes');
    }
  }, [isAuthenticated, usuario, navigate]);

  const onSubmit = async (data: FormData) => {
    if (recordar) localStorage.setItem(CLAVE_RECORDADO, data.username);
    else localStorage.removeItem(CLAVE_RECORDADO);
    await login(data.username, data.password);
  };

  return (
    <PantallaIngreso titulo="Iniciar sesión">
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate
        sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
        <div>
          <Box component="label" htmlFor="ingreso-usuario" sx={estiloEtiqueta}>Usuario</Box>
          <TextField
            {...campoUsuario}
            inputRef={refUsuario}
            id="ingreso-usuario"
            onChange={e => { e.target.value = limpiarUsername(e.target.value); void campoUsuario.onChange(e); }}
            placeholder="Ingresa tu usuario" fullWidth autoComplete="username"
            error={!!errors.username} helperText={errors.username?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start"><PersonOutlinedIcon sx={GRIS} /></InputAdornment>
                ),
              },
              htmlInput: { maxLength: 30, autoCapitalize: 'none', spellCheck: false },
            }}
            sx={estiloCampo}
          />
        </div>

        <div>
          <Box component="label" htmlFor="ingreso-clave" sx={estiloEtiqueta}>Contraseña</Box>
          <TextField
            {...campoClave}
            inputRef={refClave}
            id="ingreso-clave"
            onChange={e => { e.target.value = limpiarPassword(e.target.value, 128); void campoClave.onChange(e); }}
            placeholder="••••••••" type={verPassword ? 'text' : 'password'} fullWidth
            autoComplete="current-password"
            error={!!errors.password} helperText={errors.password?.message}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start"><LockOutlinedIcon sx={GRIS} /></InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setVerPassword(v => !v)} edge="end" size="small" sx={GRIS}
                      aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    >
                      {verPassword ? <VisibilityOffOutlinedIcon /> : <VisibilityOutlinedIcon />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
              htmlInput: { maxLength: 128 },
            }}
            sx={estiloCampo}
          />
        </div>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
          <FormControlLabel
            label="Recordarme"
            control={
              <Checkbox checked={recordar} onChange={e => setRecordar(e.target.checked)} size="small" sx={GRIS} />
            }
            slotProps={{ typography: { sx: { fontSize: 14.5 } } }}
          />
          <Link component={RouterLink} to="/olvide-password" underline="always"
            sx={{ fontSize: 14.5, color: 'rgba(255,255,255,.72)', textDecorationColor: 'rgba(255,255,255,.4)' }}>
            ¿Olvidaste tu contraseña?
          </Link>
        </Box>

        {aviso && !error && <Alert severity="success">{aviso}</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        <Button type="submit" disabled={isLoading} variant="contained" fullWidth size="large"
          endIcon={<ArrowForwardIcon />} sx={estiloBoton}>
          {isLoading ? 'Ingresando...' : 'Ingresar'}
        </Button>
      </Box>
    </PantallaIngreso>
  );
}
