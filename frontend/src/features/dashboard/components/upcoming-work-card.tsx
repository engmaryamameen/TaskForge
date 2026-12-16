'use client';

import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { IconArrowRight } from '@/components/icons';
import { AssignmentIcon } from '@/shared/assets/dashboard-icons';
import type { Task } from '@/types';
import { DashboardWidgetCardHeader } from './dashboard-widget-card-header';

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function parseDue(iso: string): Date {
  return startOfDay(new Date(iso));
}

interface UpcomingWorkCardProps {
  tasks: Task[];
  currentUserId: string | undefined;
}

export function UpcomingWorkCard({ tasks, currentUserId }: UpcomingWorkCardProps) {
  const mine = currentUserId ? tasks.filter((t) => t.assignedTo === currentUserId && t.status !== 'done') : [];
  const now = startOfDay(new Date());

  const withDue = mine.filter((t) => t.dueDate);
  const overdue = withDue.filter((t) => parseDue(t.dueDate!) < now);
  const dueToday = withDue.filter((t) => parseDue(t.dueDate!).getTime() === now.getTime());
  const upcoming = withDue.filter((t) => {
    const d = parseDue(t.dueDate!);
    return d > now;
  });
  const noDue = mine.filter((t) => !t.dueDate);

  const hasAny = mine.length > 0;

  if (!hasAny) {
    return (
      <Card padding="lg" className="flex h-full min-w-0 flex-col shadow-xs">
        <DashboardWidgetCardHeader
          icon={<AssignmentIcon className="h-5 w-5" />}
          eyebrow="My work"
          title="Your assignments"
          subtitle="Nothing assigned yet"
        />
        <p className="mt-5 flex-1 text-sm leading-relaxed text-neutral-500">
          When you’re assigned work, counts by due window will show here.
        </p>
        <Link
          href="/tasks"
          className="mt-5 inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700"
        >
          Browse tasks <IconArrowRight className="h-3 w-3" />
        </Link>
      </Card>
    );
  }

  return (
    <Card padding="lg" className="flex h-full min-w-0 flex-col bg-gradient-to-br from-white via-white to-primary-50/60 shadow-xs">
      <DashboardWidgetCardHeader
        icon={<AssignmentIcon className="h-5 w-5" />}
        eyebrow="My work"
        title="Your assignments"
        subtitle="Open work that belongs to you."
        action={
          <Link href="/tasks" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-700 underline-offset-4 hover:underline">
            View all
          </Link>
        }
      />
      <p className="mt-6 text-4xl font-semibold tabular-nums tracking-tight text-neutral-900">{mine.length}<span className="ml-2 text-sm font-normal tracking-normal text-neutral-600">open tasks</span></p>
      <ul className="mt-6 grid flex-1 grid-cols-2 gap-x-6 gap-y-5 text-sm">
        <li className="border-t border-neutral-200 pt-3">
          <span className="block text-xs text-neutral-600">Overdue</span>
          <span className={`mt-1 block text-xl font-semibold tabular-nums ${overdue.length ? 'text-rose-700' : 'text-neutral-900'}`}>{overdue.length}</span>
        </li>
        <li className="border-t border-neutral-200 pt-3">
          <span className="block text-xs text-neutral-600">Due today</span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-neutral-900">{dueToday.length}</span>
        </li>
        <li className="border-t border-neutral-200 pt-3">
          <span className="block text-xs text-neutral-600">Upcoming</span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-neutral-900">{upcoming.length}</span>
        </li>
        <li className="border-t border-neutral-200 pt-3">
          <span className="block text-xs text-neutral-600">No due date</span>
          <span className="mt-1 block text-xl font-semibold tabular-nums text-neutral-900">{noDue.length}</span>
        </li>
      </ul>
    </Card>
  );
}
