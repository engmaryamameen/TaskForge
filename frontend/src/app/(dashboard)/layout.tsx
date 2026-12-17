'use client';

import { useSessionGuard } from '@/features/auth/hooks/useSessionGuard';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { WorkspaceShellSkeleton } from '@/components/ui/workspace-shell-skeleton';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const status = useSessionGuard('protected');

  useSocketEvents();

  if (status !== 'authenticated') {
    return <WorkspaceShellSkeleton />;
  }

  return <DashboardShell>{children}</DashboardShell>;
}
