import { Avatar, Button } from '@heroui/react';
import { useAuth } from '@/hooks/useAuth';

export function DashboardPage() {
  const { user, logout } = useAuth();

  const displayName = user?.name ?? user?.email ?? '用户';
  const avatarInitial = (user?.name ?? user?.email ?? 'U').charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b border-default-200 bg-background px-4 py-3">
        <span className="text-lg font-semibold tracking-tight">Wabi</span>
        <div className="flex items-center gap-3">
          <Avatar size="sm">
            <Avatar.Fallback>{avatarInitial}</Avatar.Fallback>
          </Avatar>
          <span className="hidden text-sm text-default-600 sm:block">{displayName}</span>
          <Button
            variant="outline"
            size="sm"
            onPress={() => void logout()}
          >
            登出
          </Button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
        <h2 className="text-2xl font-semibold text-foreground">
          你好，{displayName}
        </h2>
        <p className="text-default-400">Dashboard 正在建设中</p>
      </main>
    </div>
  );
}

export default DashboardPage;
