'use client';

import type { Task } from '@/types';
import { TaskPriority } from '@/types';
import { Card } from '@/components/ui/card';
import { DashboardWidgetCardHeader } from './dashboard-widget-card-header';
import { PriorityIcon } from '@/shared/assets/dashboard-icons';

const ROWS: { key: TaskPriority; label: string; bar: string }[] = [
  { key: TaskPriority.URGENT, label: 'Urgent', bar: 'bg-rose-500' },
  { key: TaskPriority.HIGH, label: 'High', bar: 'bg-amber-500' },
  { key: TaskPriority.MEDIUM, label: 'Medium', bar: 'bg-sky-500' },
  { key: TaskPriority.LOW, label: 'Low', bar: 'bg-slate-400' },
];

interface PriorityMixCardProps {
  tasks: Task[];
}

export function PriorityMixCard({ tasks }: PriorityMixCardProps) {
  const total = tasks.length;
  const max = Math.max(...ROWS.map((r) => tasks.filter((t) => t.priority === r.key).length), 1);

  return (
    <Card padding="lg" className="flex h-full min-w-0 flex-col shadow-xs">
      <DashboardWidgetCardHeader
        icon={<PriorityIcon className="h-5 w-5" />}
        eyebrow="Priority mix"
        title="Priority distribution"
        subtitle="See what needs attention first."
      />
      <div className="mt-6 grid flex-1 gap-4 sm:grid-cols-2">
        {ROWS.map((row) => {
          const count = tasks.filter((t) => t.priority === row.key).length;
          const pct = total > 0 ? Math.round((count / max) * 100) : 0;
          return (
            <div key={row.key}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-neutral-700">{row.label}</span>
                <span className="tabular-nums text-sm font-semibold text-neutral-900">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-neutral-100" role="img" aria-label={`${row.label}: ${count} tasks`}>
                <div className={`h-full rounded-full transition-[width] duration-500 ${row.bar}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
