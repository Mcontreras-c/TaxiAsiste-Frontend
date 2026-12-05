import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UsuarioAuth } from '../types';
import { login as apiLogin, logout as apiLogout } from '../api/auth';

interface AuthState {
  usuario: UsuarioAuth | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  /** Mensaje para la pantalla de ingreso tras una salida que lo necesita (ej. cambio de clave). */
  aviso: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: (aviso?: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      usuario: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      aviso: null,

      login: async (username, password) => {
        set({ isLoading: true, error: null, aviso: null });
        try {
          const data = await apiLogin(username, password);
          set({
            usuario: data.usuario,
            token: data.access,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err: any) {
          const msg = err?.response?.data?.detail ?? 'Error al iniciar sesión.';
          set({ error: msg, isLoading: false });
        }
      },

      logout: (aviso) => {
        apiLogout();
        // El aviso solo se reemplaza si llega uno: las peticiones que quedaban en curso vuelven a llamar a logout().
        set((s) => ({ usuario: null, token: null, isAuthenticated: false, error: null, aviso: aviso ?? s.aviso }));
      },
    }),
    {
      name: 'taxiasiste-auth',
      partialize: (state) => ({
        usuario: state.usuario,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
