import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Box, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText,
  Avatar, Typography, AppBar, Toolbar, Divider, Breadcrumbs, Link as MLink, Chip, useMediaQuery,
} from '@mui/material';
import { LogOut, Menu, PanelLeftClose, ChevronRight, WifiOff, User, Bell, KeyRound, Smartphone } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useConnectionStore } from '../store/connectionStore';
import { NAV_ITEMS, type Rol } from '../config/permisos';
import { colors } from '../theme';
import { getPerfilConductor } from '../api/conductor';
import { getLinkDescargaApp } from '../api/app';
import CambiarPasswordDialog from './CambiarPasswordDialog';
import PerfilDialog from './PerfilDialog';
import ConfirmarPasswordDialog from './ConfirmarPasswordDialog';
import { useCierreInactividad } from '../hooks/useCierreInactividad';
import { olvidarPermiso } from '../api/confirmacion';
import { formatearRut } from '../utils/campos';
import logo from '../assets/logo.jpg';

const ROL_LABEL: Record<Rol, string> = {
  Administrador: 'Administrador',
  Central:       'Central telefónica',
  Tesorero:      'Tesorero',
  Secretario:    'Secretario',
  Conductor:     'Conductor',
};

const DRAWER_OPEN = 240;
const DRAWER_CLOSED = 72;

const MINUTOS_INACTIVIDAD = 15;

// Teléfono y tablet vertical: el menú se abre encima del contenido.
const ANGOSTA = '(max-width:899.95px)';
// Notebook chico o proyector: el menú parte recogido para dejar espacio.
const MEDIANA = '(max-width:1199.95px)';

export default function Layout() {
  const esAngosta = useMediaQuery(ANGOSTA, { noSsr: true });
  const [open, setOpen] = useState(() => !window.matchMedia?.(MEDIANA).matches);
  const [menuMovil, setMenuMovil] = useState(false);
  // En pantalla angosta el menú siempre se muestra completo cuando está abierto.
  const expandido = esAngosta || open;
  const cerrarMenuMovil = () => setMenuMovil(false);
  const [cambiarPassOpen, setCambiarPassOpen] = useState(false);
  const [perfilOpen, setPerfilOpen] = useState(false);
  const { usuario, logout } = useAuthStore();
  const conexionInestable = useConnectionStore((s) => s.estado === 'inestable');
  const navigate = useNavigate();
  const location = useLocation();

  const rol = usuario?.rol as Rol | undefined;
  const esConductor = rol === 'Conductor';
  const navFiltrado = NAV_ITEMS.filter(item => rol && item.roles.includes(rol));
  const currentPage = NAV_ITEMS.find(item => item.to === location.pathname);

  // Nombre/RUT del conductor para la tarjeta de perfil del sidebar -- no viene
  // en el usuario del login, asi que se pide aparte solo para este rol.
  const [perfilConductor, setPerfilConductor] = useState<{ nombre: string; rut: string } | null>(null);
  useEffect(() => {
    if (!esConductor) return;
    getPerfilConductor()
      .then(p => setPerfilConductor({ nombre: `${p.socio.nombre} ${p.socio.apellido}`, rut: p.socio.rut }))
      .catch(() => {});
  }, [esConductor]);

  // Link del APK (lo define el servidor). Si no hay uno publicado, no se muestra el boton.
  const [linkApp, setLinkApp] = useState<string | null>(null);
  useEffect(() => {
    getLinkDescargaApp().then(setLinkApp).catch(() => setLinkApp(null));
  }, []);

  const handleLogout = () => {
    olvidarPermiso();
    logout();
    navigate('/login');
  };

  // Un panel de administracion no se deja abierto sin vigilar. Central queda fuera a
  // proposito: su pantalla de Solicitudes se mira durante horas sin tocarla.
  useCierreInactividad(
    rol === 'Administrador' || rol === 'Tesorero' || rol === 'Secretario',
    MINUTOS_INACTIVIDAD,
    handleLogout,
  );

  const initials = usuario?.username
    ? usuario.username.slice(0, 2).toUpperCase()
    : '??';

  const drawerWidth = expandido ? DRAWER_OPEN : DRAWER_CLOSED;

  return (
    <Box sx={{ display: 'flex', height: '100dvh', bgcolor: 'transparent' }}>
      <Drawer
        variant={esAngosta ? 'temporary' : 'permanent'}
        open={esAngosta ? menuMovil : true}
        onClose={cerrarMenuMovil}
        sx={{
          width: esAngosta ? 0 : drawerWidth,
          flexShrink: 0,
          whiteSpace: 'nowrap',
          transition: 'width .25s ease',
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            overflowX: 'hidden',
            transition: 'width .25s ease',
            background: 'linear-gradient(180deg, rgba(17,28,48,.72), rgba(11,18,32,.80))',
            WebkitBackdropFilter: 'blur(22px) saturate(140%)',
            backdropFilter: 'blur(22px) saturate(140%)',
            color: '#fff',
            borderRight: `1px solid ${colors.bordeVidrio}`,
            boxShadow: '8px 0 32px rgba(0,0,0,.35)',
          },
        }}
      >
        <Box sx={{
          display: 'flex', flexDirection: expandido ? 'row' : 'column', alignItems: 'center',
          gap: expandido ? 1.5 : 1, px: expandido ? 2 : 0, py: expandido ? 2.5 : 1.5,
          borderBottom: `1px solid ${colors.bordeVidrio}`,
        }}>
          {expandido ? (
            <Box component="img" src={logo} alt="TaxiAsiste" sx={{ height: 44, width: 'auto', maxWidth: 150, objectFit: 'contain', borderRadius: '12px', bgcolor: '#fff', p: '4px 10px', boxShadow: '0 4px 16px rgba(0,0,0,.3)' }} />
          ) : (
            <Box sx={{
              width: 34, height: 34, flexShrink: 0, borderRadius: 2,
              background: `linear-gradient(135deg, ${colors.accent300}, ${colors.accent600})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Typography sx={{ color: colors.ink, fontWeight: 700, fontSize: 12 }}>TA</Typography>
            </Box>
          )}
          <IconButton
            onClick={() => (esAngosta ? cerrarMenuMovil() : setOpen(!open))}
            size="small"
            aria-label={expandido ? 'Cerrar menú' : 'Abrir menú'}
            title={expandido ? 'Cerrar menú' : 'Abrir menú'}
            sx={{ ml: expandido ? 'auto' : 0, color: 'rgba(255,255,255,.6)', '&:hover': { bgcolor: 'rgba(255,255,255,.1)', color: '#fff' } }}
          >
            {expandido ? <PanelLeftClose size={16} /> : <Menu size={16} />}
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <List sx={{ py: 2, px: 1.25 }}>
            {expandido && (
              <Typography sx={{ px: 1.5, mb: 1, fontSize: 10, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,.45)' }}>
                Menú
              </Typography>
            )}
            {navFiltrado.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname === to;
              return (
                <ListItemButton
                  key={to}
                  component={NavLink}
                  to={to}
                  onClick={cerrarMenuMovil}
                  title={!expandido ? label : undefined}
                  sx={{
                    borderRadius: 2.5,
                    mb: 0.5,
                    py: 1.1,
                    color: isActive ? colors.accent500 : 'rgba(255,255,255,.78)',
                    bgcolor: isActive ? 'rgba(255,222,0,.12)' : 'transparent',
                    border: `1px solid ${isActive ? 'rgba(255,222,0,.28)' : 'transparent'}`,
                    boxShadow: isActive ? '0 6px 20px rgba(255,222,0,.10)' : 'none',
                    transition: 'background-color .18s ease, border-color .18s ease',
                    position: 'relative',
                    '&:hover': { bgcolor: isActive ? 'rgba(255,222,0,.16)' : 'rgba(255,255,255,.07)' },
                    '&::before': isActive ? {
                      content: '""', position: 'absolute', left: -10, top: 8, bottom: 8, width: 3,
                      borderRadius: '0 4px 4px 0',
                      background: `linear-gradient(180deg, ${colors.accent300}, ${colors.accent500})`,
                    } : undefined,
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 0, mr: expandido ? 1.5 : 'auto', color: 'inherit', justifyContent: 'center' }}>
                    <Icon size={19} />
                  </ListItemIcon>
                  {expandido && <ListItemText slotProps={{ primary: { sx: { fontSize: 14, fontWeight: 500 } } }}>{label}</ListItemText>}
                </ListItemButton>
              );
            })}
          </List>

          {esConductor && expandido && (
            <Box sx={{ px: 1.5, pb: 1 }}>
              <Box sx={{
                display: 'flex', alignItems: 'center', gap: 1.25, p: 1.5, borderRadius: 3,
                bgcolor: 'rgba(255,255,255,.1)',
              }}>
                <Box sx={{
                  width: 46, height: 46, borderRadius: '50%', flexShrink: 0, overflow: 'hidden',
                  bgcolor: 'rgba(255,255,255,.18)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: '2px solid rgba(255,255,255,.3)',
                }}>
                  {/* Placeholder -- reemplazar por la foto real del socio cuando este disponible. */}
                  <User size={22} color="#fff" />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {perfilConductor?.nombre ?? usuario?.username}
                  </Typography>
                  <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,.6)' }}>
                    {perfilConductor ? `RUT: ${formatearRut(perfilConductor.rut)}` : ''}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </Box>

        {linkApp && (
          <Box sx={{ px: 1.25, pb: 1 }}>
            <ListItemButton
              component="a"
              href={linkApp}
              target="_blank"
              rel="noopener noreferrer"
              title={!expandido ? 'Descargar app' : undefined}
              sx={{
                borderRadius: 2.5, py: 1.1, color: 'rgba(255,255,255,.78)',
                bgcolor: 'rgba(255,255,255,.08)',
                '&:hover': { bgcolor: 'rgba(255,255,255,.16)', color: '#fff' },
              }}
            >
              <ListItemIcon sx={{ minWidth: 0, mr: expandido ? 1.5 : 'auto', color: 'inherit', justifyContent: 'center' }}>
                <Smartphone size={19} />
              </ListItemIcon>
              {expandido && <ListItemText slotProps={{ primary: { sx: { fontSize: 14, fontWeight: 500 } } }}>Descargar app</ListItemText>}
            </ListItemButton>
          </Box>
        )}

        <Divider sx={{ borderColor: colors.bordeVidrio }} />
        <Box sx={{
          display: 'flex', flexDirection: expandido ? 'row' : 'column', alignItems: 'center',
          gap: expandido ? 1.25 : 0.75, px: expandido ? 1.5 : 0, py: 1.5,
        }}>
          <Avatar
            onClick={() => setPerfilOpen(true)} title="Mi perfil"
            sx={{
              width: 34, height: 34, fontSize: 13, fontWeight: 700, color: colors.ink, cursor: 'pointer',
              background: `linear-gradient(135deg, ${colors.accent300}, ${colors.accent600})`,
            }}>
            {initials}
          </Avatar>
          {expandido && (
            <Box
              onClick={() => setPerfilOpen(true)} title="Mi perfil"
              sx={{ flex: 1, minWidth: 0, cursor: 'pointer', '&:hover p:first-of-type': { textDecoration: 'underline' } }}
            >
              <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {usuario?.username}
              </Typography>
              <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,.55)' }}>
                {rol ? ROL_LABEL[rol] : ''}
              </Typography>
            </Box>
          )}
          <IconButton onClick={() => setCambiarPassOpen(true)} size="small" title="Cambiar contraseña" aria-label="Cambiar contraseña" sx={{ color: 'rgba(255,255,255,.55)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,.1)' } }}>
            <KeyRound size={16} />
          </IconButton>
          <IconButton onClick={handleLogout} size="small" title="Cerrar sesión" aria-label="Cerrar sesión" sx={{ color: 'rgba(255,255,255,.55)', '&:hover': { color: '#ff8a8a', bgcolor: 'rgba(255,255,255,.1)' } }}>
            <LogOut size={16} />
          </IconButton>
        </Box>
      </Drawer>

      <CambiarPasswordDialog open={cambiarPassOpen} onClose={() => setCambiarPassOpen(false)} />
      <ConfirmarPasswordDialog />
      <PerfilDialog open={perfilOpen} onClose={() => setPerfilOpen(false)} onCambiarClave={() => setCambiarPassOpen(true)} />

      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <AppBar
          position="static"
          elevation={0}
          sx={{
            bgcolor: 'rgba(11,18,32,.55)',
            backdropFilter: 'blur(18px) saturate(140%)',
            WebkitBackdropFilter: 'blur(18px) saturate(140%)',
            borderBottom: `1px solid ${colors.bordeVidrio}`,
            color: 'text.primary',
          }}
        >
          <Toolbar variant="dense" sx={{ minHeight: 56 }}>
            {esAngosta && (
              <IconButton
                onClick={() => setMenuMovil(true)} aria-label="Abrir menú" edge="start"
                sx={{ mr: 1, color: 'text.primary' }}
              >
                <Menu size={20} />
              </IconButton>
            )}
            <Breadcrumbs separator={<ChevronRight size={14} color="rgba(255,255,255,.35)" />}>
              <MLink underline="none" sx={{ fontSize: 14, color: 'text.secondary' }}>TaxiAsiste</MLink>
              <Typography sx={{ fontSize: 14, fontWeight: 600 }}>{currentPage?.label ?? 'Inicio'}</Typography>
            </Breadcrumbs>
            {conexionInestable && (
              <Chip
                icon={<WifiOff size={14} />}
                label="Conexión inestable"
                size="small"
                title="Las actualizaciones automáticas (solicitudes, móviles, mapa) están fallando repetidamente."
                sx={{
                  ml: 'auto', fontWeight: 700, fontSize: 11.5,
                  bgcolor: 'rgba(251,146,60,.14)', color: '#fb923c',
                  '& .MuiChip-icon': { color: '#fb923c' },
                }}
              />
            )}
            {esConductor && (
              <IconButton size="small" sx={{ ml: conexionInestable ? 1 : 'auto', color: 'text.secondary' }} title="Notificaciones">
                <Bell size={17} />
              </IconButton>
            )}
          </Toolbar>
        </AppBar>

        <Box sx={{ flex: 1, overflowY: 'auto', p: location.pathname === '/solicitudes' ? 0 : { xs: 1.5, sm: 3, lg: 4 } }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}
