import axios from 'axios';
import { router } from '@/lib/router';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach access token from sessionStorage
api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token');
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401 and attempt token refresh
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config &&
      !(error.config as unknown as Record<string, unknown>)['_retry']
    ) {
      (error.config as unknown as Record<string, unknown>)['_retry'] = true;
      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        sessionStorage.removeItem('access_token');
        void router.navigate({ to: '/login' });
        return Promise.reject(error);
      }
      try {
        const { data } = await axios.post<{ accessToken: string; refreshToken: string }>(
          '/api/auth/refresh',
          { refreshToken },
        );
        localStorage.setItem('refresh_token', data.refreshToken);
        sessionStorage.setItem('access_token', data.accessToken);
        if (error.config.headers) {
          error.config.headers['Authorization'] = `Bearer ${data.accessToken}`;
        }
        return api(error.config);
      } catch {
        sessionStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        void router.navigate({ to: '/login' });
      }
    }
    return Promise.reject(error);
  },
);

export default api;
