'use client';

import Link from 'next/link';

interface DashboardKpiRowProps {
  totalProjects: number;
  totalTasks: number;
  inProgressCount: number;
  completionRate: number;
  doneCount: number;
}

export function DashboardKpiRow({
  totalProjects,
  totalTasks,
  inProgressCount,
  completionRate,
  doneCount,
}: DashboardKpiRowProps) {
  return (
    <section aria-label="Workspace at a glance" className="grid overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-xs sm:grid-cols-2 xl:grid-cols-4">
      {[
        { label: 'Projects', value: totalProjects, detail: 'In this workspace', href: '/projects' },
        { label: 'Tasks', value: totalTasks, detail: `${inProgressCount} in progress`, href: '/tasks' },
        { label: 'In progress', value: inProgressCount, detail: 'Work underway', href: '/tasks?status=in-progress' },
        { label: 'Completed', value: `${completionRate}%`, detail: `${doneCount} of ${totalTasks} tasks`, href: '/tasks?status=done' },
      ].map((item, index) => (
        <Link key={item.label} href={item.href} className={`group min-w-0 px-5 py-5 transition-colors hover:bg-primary-50/40 focus-visible:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600 sm:px-6 ${index < 2 ? 'border-b border-neutral-100 xl:border-b-0' : ''} ${index % 2 === 0 ? 'sm:border-r sm:border-neutral-100' : ''} ${index > 0 ? 'xl:border-l xl:border-neutral-100' : ''}`}>
          <span className="text-xs font-medium uppercase tracking-[0.12em] text-neutral-500">{item.label}</span>
          <span className="mt-3 block text-4xl font-semibold tabular-nums tracking-[-0.05em] text-neutral-900">{item.value}</span>
          <span className="mt-1 block text-sm text-neutral-500 group-hover:text-primary-800">{item.detail}</span>
        </Link>
      ))}
    </section>
  );
}
