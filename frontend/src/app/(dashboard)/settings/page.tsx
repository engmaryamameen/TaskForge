'use client';

import Link from 'next/link';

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

  if (isLoading) return <PageSkeleton variant="detail" />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">Your workspace</p>
        <h1 className="text-3xl font-semibold tracking-[-0.04em] text-neutral-900 sm:text-4xl">Settings</h1>
        <p className="mt-2 text-sm text-neutral-600">Manage your account, workspace, connections, and security.</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label="Settings sections" className="flex gap-1 overflow-x-auto pb-2 lg:sticky lg:top-5 lg:flex-col lg:overflow-visible">
          {[
            { href: '#profile', label: 'Profile', visible: !!user },
            { href: '#workspace', label: 'Workspace', visible: !!org },
            { href: '#connections', label: 'Connections', visible: !!org },
            { href: '#billing', label: 'Billing', visible: !!org },
            { href: '#security', label: 'Security', visible: !!user },
          ].filter((item) => item.visible).map((item) => (
            <a key={item.href} href={item.href} className="min-h-11 shrink-0 rounded-lg px-3 py-3 text-sm font-medium text-neutral-600 transition-colors hover:bg-white hover:text-primary-800 focus-visible:outline-2 focus-visible:outline-primary-600">{item.label}</a>
          ))}
        </nav>

        <div className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs">
          {user && <div id="profile" className="scroll-mt-20"><ProfileSettingsForm /></div>}
          {org && <div id="workspace" className="scroll-mt-20"><WorkspaceSettingsCard organization={org} currentRole={currentRole} isActiveWorkspace /></div>}
          {org && <div id="connections" className="scroll-mt-20"><ConnectionsSettingsCard currentRole={currentRole} /></div>}
          {org && <section id="billing" className="scroll-mt-20 border-b border-neutral-100 px-5 py-6 sm:px-7 sm:py-8"><h2 className="text-lg font-semibold text-neutral-900">Billing and plans</h2><p className="mt-1 text-sm leading-6 text-neutral-600">See the current plan, capacity, and payment options for this workspace.</p><Link href="/billing" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 hover:text-teal-900">View billing →</Link></section>}
          {user && <div id="security" className="scroll-mt-20"><SecuritySettingsCard user={user} /></div>}
        </div>
      </div>
    </div>
  );
}
