import { describe, expect, it } from 'vitest';
import { HOME_POR_ROL, NAV_ITEMS, tieneAcceso, type Rol } from './permisos';

describe('tieneAcceso', () => {
  it('permite el acceso cuando el rol esta en la lista de la ruta', () => {
    expect(tieneAcceso('Administrador', '/dashboard')).toBe(true);
    expect(tieneAcceso('Central', '/solicitudes')).toBe(true);
    expect(tieneAcceso('Tesorero', '/tesoreria')).toBe(true);
    expect(tieneAcceso('Tesorero', '/dashboard')).toBe(true);
    expect(tieneAcceso('Secretario', '/dashboard')).toBe(true);
    expect(tieneAcceso('Secretario', '/socios')).toBe(true);
  });

  it('deniega el acceso cuando el rol no esta en la lista de la ruta', () => {
    expect(tieneAcceso('Central', '/tesoreria')).toBe(false);
    expect(tieneAcceso('Conductor', '/socios')).toBe(false);
    expect(tieneAcceso('Secretario', '/tesoreria')).toBe(false);
  });

  it('la pantalla de Clientes (pasajeros) es solo para el Administrador', () => {
    expect(tieneAcceso('Administrador', '/clientes')).toBe(true);
    (['Central', 'Tesorero', 'Secretario', 'Conductor'] as Rol[]).forEach(rol => {
      expect(tieneAcceso(rol, '/clientes')).toBe(false);
    });
  });

  it('deniega el acceso a una ruta que no existe en NAV_ITEMS', () => {
    expect(tieneAcceso('Administrador', '/ruta-inexistente')).toBe(false);
  });

  it('Conductor solo tiene acceso a /conductor', () => {
    const rol: Rol = 'Conductor';
    expect(tieneAcceso(rol, '/conductor')).toBe(true);
    expect(tieneAcceso(rol, '/dashboard')).toBe(false);
    expect(tieneAcceso(rol, '/solicitudes')).toBe(false);
    expect(tieneAcceso(rol, '/reportes')).toBe(false);
    expect(tieneAcceso(rol, '/tesoreria')).toBe(false);
    expect(tieneAcceso(rol, '/socios')).toBe(false);
  });

  it('la Fila Virtual no es una pantalla del conductor: solo ve su panel', () => {
    expect(NAV_ITEMS.some(n => n.to === '/fila-virtual')).toBe(false);
    expect(tieneAcceso('Conductor', '/fila-virtual')).toBe(false);
    expect(NAV_ITEMS.filter(n => n.roles.includes('Conductor')).map(n => n.to)).toEqual(['/conductor']);
  });
});

describe('orden del menu', () => {
  it('Solicitudes es la primera seccion y el Dashboard va justo debajo', () => {
    const rutas = NAV_ITEMS.map(n => n.to);
    expect(rutas[0]).toBe('/solicitudes');
    expect(rutas[1]).toBe('/dashboard');
  });

  it('para el Administrador el menu empieza por Solicitudes y luego Dashboard', () => {
    const menu = NAV_ITEMS.filter(n => n.roles.includes('Administrador')).map(n => n.to);
    expect(menu.slice(0, 2)).toEqual(['/solicitudes', '/dashboard']);
  });

  it('el reordenamiento no cambia quien accede a cada pantalla', () => {
    expect(tieneAcceso('Central', '/solicitudes')).toBe(true);
    expect(tieneAcceso('Central', '/dashboard')).toBe(false);
    expect(tieneAcceso('Tesorero', '/solicitudes')).toBe(false);
  });
});

describe('HOME_POR_ROL', () => {
  it('cada rol tiene una pagina de inicio a la que efectivamente tiene acceso', () => {
    // Evita que HOME_POR_ROL y NAV_ITEMS.roles se desincronicen sin que
    // nadie lo note -- si esto fallara, el login redirigiria a un rol a una
    // pantalla que RoleRoute (App.tsx) le va a rebotar inmediatamente.
    (Object.entries(HOME_POR_ROL) as [Rol, string][]).forEach(([rol, home]) => {
      expect(tieneAcceso(rol, home)).toBe(true);
    });
  });

  it('el Administrador y la Central entran directo a Solicitudes', () => {
    expect(HOME_POR_ROL.Administrador).toBe('/solicitudes');
    expect(HOME_POR_ROL.Central).toBe('/solicitudes');
  });
});
