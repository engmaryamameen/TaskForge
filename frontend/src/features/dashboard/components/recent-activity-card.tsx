'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { formatRelative } from '@/lib/utils';
import type { Activity } from '@/types';
import type { Membership } from '@/types';
import { formatActivityLine, resolveActorDisplayName } from '@/features/dashboard/lib/activity-format';
import { IconArrowRight } from '@/components/icons';

const ENTITY_TONES: Record<string, string> = {
  task: 'bg-primary-500',
  project: 'bg-sky-500',
  member: 'bg-emerald-500',
  invite: 'bg-amber-500',
};

interface RecentActivityCardProps {
  activities: Activity[];
  members: Membership[] | undefined;
  currentUserId: string | undefined;
  onCreateTask: () => void;
}

function memberNameMap(members: Membership[] | undefined): Map<string, string> {
  const map = new Map<string, string>();
  if (!members) return map;
  for (const m of members) {
    const u = m.user;
    const label =
      u?.firstName || u?.lastName
        ? `${u.firstName ?? ''} ${u.lastName ?? ''}`.trim()
        : u?.email ?? 'Member';
    map.set(m.userId, label);
  }
  return map;
}

export function RecentActivityCard({
  activities,
  members,
  currentUserId,
  onCreateTask,
}: RecentActivityCardProps) {
  const names = memberNameMap(members);
  const activityIsEmpty = activities.length === 0;

  return (
    <section aria-labelledby="recent-activity-title" className="h-full rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-700">Activity</p>
          <div>
            <h2 id="recent-activity-title" className="mt-1 text-lg font-semibold tracking-tight text-neutral-900">Latest updates</h2>
            <p className="mt-1 text-sm text-neutral-600">Changes across your workspace.</p>
          </div>
        </div>
        <Link href="/activity" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-primary-600">All activity <IconArrowRight className="h-4 w-4" /></Link>
      </div>

      {!activityIsEmpty ? (
        <ol className="mt-6 divide-y divide-neutral-100">
          {activities.slice(0, 4).map((activity) => {
            const entityType = activity.entityType || activity.eventType?.split('.')[0] || 'default';
            const tone = ENTITY_TONES[entityType] || 'bg-neutral-400';
            const actor = resolveActorDisplayName(activity.triggeredBy, names, currentUserId);
            const line = formatActivityLine(activity, actor);

            return (
              <li
                key={activity.id}
                className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
              >
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${tone}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-snug text-neutral-800">{line}</p>
                  <p className="mt-1 text-xs text-neutral-500">{formatRelative(activity.createdAt)}</p>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="rounded-xl border border-dashed border-neutral-200/90 bg-gradient-to-b from-neutral-50/80 to-white px-4 py-8 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-xs ring-1 ring-neutral-100">
            <span className="h-2.5 w-2.5 rounded-full bg-primary-500" />
          </div>
          <p className="text-sm font-semibold text-neutral-800">Nothing in the feed yet</p>
          <p className="mx-auto mt-2 max-w-[240px] text-xs leading-relaxed text-neutral-500">
            Create a task or invite someone — updates will appear here as your team works.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button type="button" variant="secondary" size="sm" onClick={onCreateTask}>
              Create task
            </Button>
            <Link href="/organizations">
              <Button variant="ghost" size="sm">
                Invite teammates
              </Button>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
