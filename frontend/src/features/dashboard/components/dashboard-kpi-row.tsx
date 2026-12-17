'use client';

import Link from 'next/link';
import { IconArrowRight, IconFolder, IconCheckSquare, IconTrendingUp, IconTarget } from '@/components/icons';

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
  const metrics = [
    { label: 'Projects', value: totalProjects, detail: 'In this workspace', icon: IconFolder, href: '/projects', tone: 'text-[#16877b]' },
    { label: 'Tasks', value: totalTasks, detail: 'Across all projects', icon: IconCheckSquare, href: '/tasks', tone: 'text-[#53769c]' },
    { label: 'Moving', value: inProgressCount, detail: 'In progress now', icon: IconTrendingUp, href: '/tasks', tone: 'text-[#b66d30]' },
    { label: 'Finished', value: `${completionRate}%`, detail: `${doneCount} of ${totalTasks} tasks`, icon: IconTarget, href: '/tasks', tone: 'text-[#258f71]' },
  ];

  return (
    <section aria-label="Workspace at a glance" className="overflow-hidden rounded-2xl bg-white shadow-[0_12px_34px_-18px_rgba(17,62,59,0.24),0_2px_8px_-4px_rgba(17,62,59,0.1)]">
      <div className="flex items-center justify-between gap-4 px-5 pb-2 pt-5 sm:px-7">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#16877b]">At a glance</p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-neutral-900">The work, in numbers</h2>
        </div>
        <span className="hidden text-xs text-neutral-500 sm:block">Live workspace totals</span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-[#e5eeeb] lg:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, href, tone }) => (
          <Link key={label} href={href} className="group relative flex min-h-[148px] flex-col justify-between bg-white px-5 py-5 transition-colors duration-200 hover:bg-[#f2faf7] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary-600 sm:px-7">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-neutral-600">{label}</span>
              <Icon className={`h-5 w-5 shrink-0 ${tone}`} aria-hidden="true" />
            </div>
            <div className="flex items-end justify-between gap-2">
              <div>
                <span className="block text-[2.6rem] font-semibold leading-none tabular-nums tracking-[-0.06em] text-neutral-900 sm:text-5xl">{value}</span>
                <span className="mt-2 block text-xs text-neutral-500">{detail}</span>
              </div>
              <IconArrowRight className="mb-1 h-4 w-4 shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-primary-700" aria-hidden="true" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
