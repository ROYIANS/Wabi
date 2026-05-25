import {
  Avatar,
  Button,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
} from '@heroui/react';
import { useAuth } from '@/hooks/useAuth';

export function DashboardPage() {
  const { user, logout } = useAuth();

  const displayName = user?.name ?? user?.email ?? '用户';
  const avatarName = user?.name ?? user?.email ?? 'U';

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar isBordered maxWidth="full">
        <NavbarBrand>
          <span className="text-lg font-semibold tracking-tight">Wabi</span>
        </NavbarBrand>
        <NavbarContent justify="end">
          <NavbarItem className="flex items-center gap-3">
            <Avatar
              name={avatarName}
              size="sm"
            />
            <span className="hidden text-sm text-default-600 sm:block">{displayName}</span>
            <Button
              color="default"
              size="sm"
              variant="flat"
              onPress={() => void logout()}
            >
              登出
            </Button>
          </NavbarItem>
        </NavbarContent>
      </Navbar>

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
