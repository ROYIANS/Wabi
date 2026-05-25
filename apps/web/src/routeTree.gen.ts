// This file is a manual stub — TanStack Router Vite plugin is not configured.
// Update this file manually when adding or changing routes.

import { createRootRoute, createRoute, lazyRouteComponent, redirect } from '@tanstack/react-router';
import { RootComponent } from './routes/__root';
import { AppLayout, appBeforeLoad } from './routes/_app';
import { AuthLayout, authBeforeLoad } from './routes/_auth';

export const rootRoute = createRootRoute({ component: RootComponent });

export const appLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_app',
  beforeLoad: appBeforeLoad,
  component: AppLayout,
});

export const authLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: '_auth',
  beforeLoad: authBeforeLoad,
  component: AuthLayout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => appLayoutRoute,
  path: '/dashboard',
  component: lazyRouteComponent(() => import('./routes/_app/dashboard'), 'DashboardPage'),
});

const loginRoute = createRoute({
  getParentRoute: () => authLayoutRoute,
  path: '/login',
  component: lazyRouteComponent(() => import('./routes/_auth/login'), 'LoginPage'),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    const accessToken = sessionStorage.getItem('access_token');
    const refreshToken = localStorage.getItem('refresh_token');
    if (accessToken || refreshToken) {
      throw redirect({ to: '/dashboard' });
    }
    throw redirect({ to: '/login' });
  },
  component: () => null,
});

export const routeTree = rootRoute.addChildren([
  indexRoute,
  appLayoutRoute.addChildren([dashboardRoute]),
  authLayoutRoute.addChildren([loginRoute]),
]);
