import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { addToast } from '@heroui/react';
import type { UserProfile } from '@wabi/shared';
import api from '@/lib/api';
import { useAuth } from './useAuth';

interface LoginDto {
  email: string;
  password: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export function useLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (dto: LoginDto) =>
      api.post<LoginResponse>('/auth/login', dto).then((r) => r.data),
    onSuccess: (data) => {
      login(data.user, data.accessToken, data.refreshToken);
      navigate({ to: '/dashboard' });
    },
    onError: () => {
      addToast({ title: '登录失败', description: '请检查邮箱和密码后重试', color: 'danger' });
    },
  });
}
