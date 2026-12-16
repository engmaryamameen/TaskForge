'use client';

import Link from 'next/link';
import { IconArrowRight } from '@/components/icons';

interface WorkflowSummaryCardProps {
  todoCount: number;
  inProgressCount: number;
  doneCount: number;
  totalTasks: number;
  completionRate: number;
}

export function WorkflowSummaryCard({ todoCount, inProgressCount, doneCount, totalTasks, completionRate }: WorkflowSummaryCardProps) {
  const stages = [
    { label: 'To do', count: todoCount, color: 'bg-slate-400', text: 'text-slate-600' },
    { label: 'In progress', count: inProgressCount, color: 'bg-amber-500', text: 'text-amber-700' },
    { label: 'Done', count: doneCount, color: 'bg-teal-500', text: 'text-teal-700' },
  ];

  return (
    <section aria-labelledby="workflow-health-title" className="h-full rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary-700">Workflow</p>
          <h2 id="workflow-health-title" className="mt-1 text-lg font-semibold tracking-tight text-neutral-900">Where the work stands</h2>
          <p className="mt-1 text-sm text-neutral-600">A live view of tasks across every project.</p>
        </div>
        <Link href="/tasks" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-primary-600">Open board <IconArrowRight className="h-4 w-4" /></Link>
      </div>

      <div className="mt-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-4xl font-semibold tabular-nums tracking-tight text-neutral-900">{totalTasks}</p>
          <p className="mt-1 text-sm text-neutral-600">tasks in the workspace</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums tracking-tight text-primary-700">{completionRate}%</p>
          <p className="mt-1 text-xs text-neutral-600">completed</p>
        </div>
      </div>

      <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-neutral-100" role="img" aria-label={`${todoCount} to do, ${inProgressCount} in progress, ${doneCount} done`}>
        {stages.map((stage) => stage.count > 0 && (
          <span key={stage.label} className={stage.color} style={{ width: `${(stage.count / totalTasks) * 100}%` }} />
        ))}
      </div>
      <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-neutral-100 pt-5">
        {stages.map((stage) => (
          <div key={stage.label} className="min-w-0">
            <dt className="flex items-center gap-2 text-xs text-neutral-600"><span className={`h-2 w-2 shrink-0 rounded-full ${stage.color}`} />{stage.label}</dt>
            <dd className={`mt-2 text-xl font-semibold tabular-nums ${stage.text}`}>{stage.count}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
