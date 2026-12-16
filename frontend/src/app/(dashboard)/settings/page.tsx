'use client';

import Link from 'next/link';
import { useEffect } from 'react';

import { useAuthStore } from '@/store/auth.store';
import { useCurrentOrganization } from '@/features/organizations/hooks/useOrganizations';
import { ErrorState } from '@/components/ui/error-state';
import { PageSkeleton } from '@/components/ui/page-skeleton';
import { ProfileSettingsForm } from '@/features/settings/components/profile-settings-form';
import { WorkspaceSettingsCard } from '@/features/settings/components/workspace-settings-card';
import { SecuritySettingsCard } from '@/features/settings/components/security-settings-card';
import { useCurrentOrgRole } from '@/features/organizations/hooks/useOrganizations';
import { ConnectionsSettingsCard } from '@/features/settings/components/connections-settings-card';

export default function SettingsPage() {
  const user = useAuthStore((s) => s.user);
  const { data: org, isLoading, isError, refetch } = useCurrentOrganization();
  const currentRole = useCurrentOrgRole();

  useEffect(() => {
    if (!isLoading && window.location.hash) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [isLoading]);

  if (isLoading) return <PageSkeleton variant="detail" />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Settings</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Manage your profile, workspace context, and security preferences.
        </p>
      </header>

      {user && <section id="profile" className="scroll-mt-8"><ProfileSettingsForm /></section>}

      {org && (
        <WorkspaceSettingsCard
          organization={org}
          currentRole={currentRole}
          isActiveWorkspace
        />
      )}

      {org && <div id="connections" className="scroll-mt-24"><ConnectionsSettingsCard currentRole={currentRole} /></div>}

      {org && <div className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6"><h2 className="text-lg font-semibold text-neutral-900">Billing and plans</h2><p className="mt-1 text-sm leading-6 text-neutral-600">See the current plan, capacity, and payment options for this workspace.</p><Link href="/billing" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 hover:text-teal-900">View billing →</Link></div>}

      {user && <section id="security" className="scroll-mt-8"><SecuritySettingsCard user={user} /></section>}
    </div>
  );
}
