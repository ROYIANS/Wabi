import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { toast } from '@heroui/react';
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
      toast.danger('邮箱或密码错误，请重试');
    },
  });
}
