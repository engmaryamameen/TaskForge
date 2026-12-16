'use client';

import Link from 'next/link';
import type { Task } from '@/types';
import { IconArrowRight } from '@/components/icons';
import { formatDueDateLabel } from '@/features/dashboard/lib/due-date-label';

const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };

interface FocusWorkProps {
  tasks: Task[];
  currentUserId?: string;
}

export function FocusWork({ tasks, currentUserId }: FocusWorkProps) {
  const open = tasks.filter((task) => task.status !== 'done');
  const mine = open.filter((task) => task.assignedTo === currentUserId);
  const source = mine.length ? mine : open;
  const next = [...source].sort((a, b) => {
    const dueA = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
    const dueB = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
    if (dueA !== dueB) return dueA - dueB;
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  }).slice(0, 4);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#cfe4de] bg-[linear-gradient(135deg,#f2faf7_0%,#ffffff_56%,#f7fafb_100%)] shadow-xs" aria-labelledby="focus-work-title">
      <div className="grid gap-8 px-6 py-7 sm:px-8 lg:grid-cols-[minmax(220px,0.8fr)_minmax(0,1.2fr)] lg:gap-12 lg:py-9">
        <div className="flex flex-col items-start">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary-700">Your next move</p>
          <h2 id="focus-work-title" className="mt-3 max-w-sm text-3xl font-semibold leading-tight tracking-tight text-neutral-900 sm:text-4xl">Keep the important work in view.</h2>
          <p className="mt-4 max-w-sm text-sm leading-6 text-neutral-600">
            {mine.length ? `${mine.length} open ${mine.length === 1 ? 'task' : 'tasks'} assigned to you.` : 'The next open tasks across your workspace.'}
          </p>
          <Link href="/tasks" className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700 underline-offset-4 transition-colors hover:text-primary-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600">
            See all tasks <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="min-w-0 border-l border-[#d6e8e3] pl-4 sm:pl-6 lg:pl-9">
          {next.length ? <ol className="divide-y divide-neutral-100">
            {next.map((task, index) => <li key={task.id}>
              <Link href={`/projects/${task.projectId}`} className="group flex min-h-20 items-center gap-4 py-3 focus-visible:rounded-lg focus-visible:outline-2 focus-visible:outline-primary-600">
                <span className="w-7 shrink-0 text-sm font-medium tabular-nums text-neutral-400">{String(index + 1).padStart(2, '0')}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-neutral-900 transition-colors group-hover:text-primary-700">{task.title}</span>
                  <span className="mt-1 block text-xs text-neutral-500">{task.dueDate ? formatDueDateLabel(task.dueDate) : task.status === 'in_progress' ? 'In progress' : 'Ready to start'}</span>
                </span>
                <span className={`hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize sm:block ${task.priority === 'urgent' ? 'bg-rose-50 text-rose-700' : task.priority === 'high' ? 'bg-amber-50 text-amber-700' : 'bg-neutral-100 text-neutral-600'}`}>{task.priority}</span>
                <IconArrowRight className="h-4 w-4 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-primary-700" />
              </Link>
            </li>)}</ol> : <p className="py-10 text-sm text-neutral-600">All caught up. New assignments will appear here.</p>}
        </div>
      </div>
    </section>
  );
}
