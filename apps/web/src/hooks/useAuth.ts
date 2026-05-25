import { useNavigate } from '@tanstack/react-router';
import type { UserProfile } from '@wabi/shared';
import api from '@/lib/api';
import { useAuthContext } from '@/stores/auth.store';

export function useAuth() {
  const { state, dispatch } = useAuthContext();
  const navigate = useNavigate();

  const login = (user: UserProfile, accessToken: string, refreshToken: string) => {
    sessionStorage.setItem('access_token', accessToken);
    localStorage.setItem('refresh_token', refreshToken);
    dispatch({ type: 'SET_USER', payload: user });
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout', {
        refreshToken: localStorage.getItem('refresh_token'),
      });
    } finally {
      sessionStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      dispatch({ type: 'CLEAR_USER' });
      navigate({ to: '/login' });
    }
  };

  return {
    user: state.user,
    isAuthenticated: !!state.user,
    isLoading: state.isLoading,
    login,
    logout,
  };
}
