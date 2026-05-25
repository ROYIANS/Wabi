import { Outlet, redirect } from '@tanstack/react-router';
import axios from 'axios';

export async function appBeforeLoad() {
  const accessToken = sessionStorage.getItem('access_token');
  if (accessToken) return;

  const refreshToken = localStorage.getItem('refresh_token');
  if (!refreshToken) {
    throw redirect({ to: '/login' });
  }

  try {
    const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(
      '/api/auth/refresh',
      { refreshToken },
    );
    sessionStorage.setItem('access_token', data.accessToken);
    localStorage.setItem('refresh_token', data.refreshToken);
  } catch {
    localStorage.removeItem('refresh_token');
    throw redirect({ to: '/login' });
  }
}

export function AppLayout() {
  return <Outlet />;
}
