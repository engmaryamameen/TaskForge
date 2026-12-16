'use client';

import { usePathname } from 'next/navigation';
import { useSessionGuard } from '@/features/auth/hooks/useSessionGuard';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const status = useSessionGuard('guest');

  const showPostVerifySuccess =
    pathname === '/auth/verify-email' && status === 'authenticated';

  /* Hide logged-in users on login/register; keep verify-email visible after token exchange */
  if (status === 'authenticated' && !showPostVerifySuccess) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white px-6 text-center" role="status" aria-live="polite">
        <div>
          <div className="mx-auto mb-5 h-8 w-8 animate-spin rounded-full border-2 border-[#bce8df] border-t-[#278e83]" aria-hidden="true" />
          <p className="text-sm font-medium text-[#315351]">Opening your workspace…</p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
