import { useState } from 'react';
import { Button, Card, CardBody, Input } from '@heroui/react';
import { z } from 'zod';
import { useLogin } from '@/hooks/useLogin';

const loginSchema = z.object({
  email: z.string().email('请输入有效的邮箱地址'),
  password: z.string().min(1, '请输入密码'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        aria-hidden="true"
        fill="none"
        height="1em"
        stroke="currentColor"
        strokeWidth={1.5}
        viewBox="0 0 24 24"
        width="1em"
      >
        <path
          d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="1em"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      width="1em"
    >
      <path
        d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<LoginFormValues>>({});

  const loginMutation = useLogin();

  const getErrorMessage = (): string | null => {
    if (!loginMutation.error) return null;
    const err = loginMutation.error as { response?: { status?: number } };
    if (err.response?.status === 401) return '邮箱或密码错误';
    return '网络错误，请稍后重试';
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFieldErrors({});

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const errors: Partial<LoginFormValues> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof LoginFormValues;
        errors[field] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    loginMutation.mutate(result.data);
  };

  const errorMessage = getErrorMessage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-default-50 px-4 py-8">
      <div className="w-full max-w-[400px]">
        <Card className="border border-default-200 shadow-none" radius="lg">
          <CardBody className="p-8">
            <div className="mb-8 text-center">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Wabi · 侘
              </h1>
              <p className="mt-1 text-sm text-default-400">记录生活，感受当下</p>
            </div>

            <form className="flex flex-col gap-4" noValidate onSubmit={handleSubmit}>
              <Input
                errorMessage={fieldErrors.email}
                isInvalid={!!fieldErrors.email}
                label="邮箱"
                size="lg"
                type="email"
                value={email}
                variant="bordered"
                onValueChange={setEmail}
              />

              <Input
                endContent={
                  <button
                    aria-label={showPassword ? '隐藏密码' : '显示密码'}
                    className="flex items-center text-default-400 hover:text-default-600 focus:outline-none"
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                }
                errorMessage={fieldErrors.password}
                isInvalid={!!fieldErrors.password}
                label="密码"
                size="lg"
                type={showPassword ? 'text' : 'password'}
                value={password}
                variant="bordered"
                onValueChange={setPassword}
              />

              {errorMessage && (
                <p className="text-sm text-danger" role="alert">
                  {errorMessage}
                </p>
              )}

              <Button
                className="mt-2"
                color="primary"
                fullWidth
                isLoading={loginMutation.isPending}
                size="lg"
                type="submit"
              >
                登录
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default LoginPage;
