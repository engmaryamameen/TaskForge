'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { IconArrowRight } from '@/components/icons';
import { WorkspaceIcon } from '@/shared/assets/dashboard-icons';
import { DashboardWidgetCardHeader } from './dashboard-widget-card-header';

interface WorkspaceHealthCardProps {
  totalMembers: number;
  totalProjects: number;
  activeTasks: number;
  completionRate: number;
  pendingInviteCount: number;
}

export function WorkspaceHealthCard({
  totalMembers,
  totalProjects,
  activeTasks,
  completionRate,
  pendingInviteCount,
}: WorkspaceHealthCardProps) {
  return (
    <Card padding="lg" className="flex h-full min-w-0 flex-col shadow-xs">
      <DashboardWidgetCardHeader
        icon={<WorkspaceIcon className="h-5 w-5" />}
        eyebrow="Insights"
        title="Workspace health"
        subtitle="A quick read on your workspace."
      />
      <dl className="mt-6 grid flex-1 grid-cols-2 gap-x-6 gap-y-5">
        <div className="border-t border-neutral-100 pt-3">
          <dt className="text-xs text-neutral-600">Members</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-neutral-900">{totalMembers}</dd>
        </div>
        <div className="border-t border-neutral-100 pt-3">
          <dt className="text-xs text-neutral-600">Projects</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-neutral-900">{totalProjects}</dd>
        </div>
        <div className="border-t border-neutral-100 pt-3">
          <dt className="text-xs text-neutral-600">Active tasks</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-neutral-900">{activeTasks}</dd>
        </div>
        <div className="border-t border-neutral-100 pt-3">
          <dt className="text-xs text-neutral-600">Completed</dt>
          <dd className="mt-1 text-2xl font-semibold tabular-nums tracking-tight text-primary-700">{completionRate}%</dd>
        </div>
        {pendingInviteCount > 0 && (
          <div className="col-span-2 flex items-center justify-between border-t border-neutral-100 pt-3 text-sm">
            <dt className="text-neutral-600">Pending invites</dt>
            <dd className="font-semibold tabular-nums text-amber-700">{pendingInviteCount}</dd>
          </div>
        )}
      </dl>
      <Link
        href="/organizations"
        className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        Manage workspace <IconArrowRight className="h-3 w-3" />
      </Link>
    </Card>
  );
}
