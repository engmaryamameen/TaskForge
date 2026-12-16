'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { DeadlineIcon } from '@/shared/assets/dashboard-icons';
import type { Task } from '@/types';
import { formatDueDateLabel } from '@/features/dashboard/lib/due-date-label';
import { DashboardWidgetCardHeader } from './dashboard-widget-card-header';

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

interface UpcomingDeadlinesCardProps {
  tasks: Task[];
}

export function UpcomingDeadlinesCard({ tasks }: UpcomingDeadlinesCardProps) {
  const withDue = tasks.filter((t) => t.dueDate && t.status !== 'done');
  const sorted = [...withDue].sort(
    (a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime(),
  );
  const top = sorted.slice(0, 5);
  const now = startOfDay(new Date());

  return (
    <Card padding="lg" className="flex h-full min-w-0 flex-col shadow-xs">
      <DashboardWidgetCardHeader
        icon={<DeadlineIcon className="h-5 w-5" />}
        eyebrow="Deadlines"
        title="Coming up"
        subtitle="The next deadlines across your projects."
        action={
          <Link href="/tasks" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-700 underline-offset-4 hover:underline">
            View all
          </Link>
        }
      />

      {top.length === 0 ? (
        <p className="mt-5 flex-1 text-sm leading-relaxed text-neutral-500">
          No upcoming deadlines. Tasks with due dates will appear here so nothing slips.
        </p>
      ) : (
        <ul className="mt-5 flex-1 divide-y divide-neutral-100">
          {top.map((t) => {
            const due = t.dueDate ? startOfDay(new Date(t.dueDate)) : null;
            const overdue = due !== null && due < now;
            const caption = t.dueDate ? formatDueDateLabel(t.dueDate) : 'No due date';

            return (
              <li key={t.id}>
                <Link href={`/projects/${t.projectId}`} className="flex min-h-14 items-center justify-between gap-4 py-2 text-sm hover:text-primary-700 focus-visible:rounded focus-visible:outline-2 focus-visible:outline-primary-600">
                  <span className="min-w-0 truncate font-medium text-neutral-900">{t.title}</span>
                  <span className={`shrink-0 text-xs ${overdue ? 'font-semibold text-rose-700' : 'text-neutral-600'}`}>{caption}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
