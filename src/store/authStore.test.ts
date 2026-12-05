import { describe, expect, it, vi } from 'vitest';
import { useAuthStore } from './authStore';

vi.mock('../api/auth', () => ({ login: vi.fn(), logout: vi.fn() }));

describe('aviso al salir', () => {
  it('una segunda salida sin aviso (petición que quedó en curso) no lo borra', () => {
    useAuthStore.getState().logout('Contraseña actualizada.');
    useAuthStore.getState().logout();
    expect(useAuthStore.getState().aviso).toBe('Contraseña actualizada.');
  });
});
