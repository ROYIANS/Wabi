import { Outlet, redirect } from '@tanstack/react-router';

export function authBeforeLoad() {
  const accessToken = sessionStorage.getItem('access_token');
  if (accessToken) {
    throw redirect({ to: '/dashboard' });
  }
}

export function AuthLayout() {
  return <Outlet />;
}
