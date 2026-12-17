'use client';

import { IconFolder, IconCheckSquare, IconTrendingUp, IconTarget } from '@/components/icons';
import { DashboardKpiCard } from './dashboard-kpi-card';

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
    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <DashboardKpiCard
        label="Projects"
        value={totalProjects}
        hint="In workspace"
        icon={<IconFolder className="h-5 w-5" />}
        accentClass="ring-primary-100"
        iconBgClass="bg-primary-50"
        iconColorClass="text-primary-600"
        surfaceClass="bg-[#eef7f4]"
      />
      <DashboardKpiCard
        label="Total tasks"
        value={totalTasks}
        hint={`${inProgressCount} in progress`}
        icon={<IconCheckSquare className="h-5 w-5" />}
        accentClass="ring-primary-100"
        iconBgClass="bg-primary-50"
        iconColorClass="text-primary-700"
        surfaceClass="bg-[#f1f6f8]"
      />
      <DashboardKpiCard
        label="In progress"
        value={inProgressCount}
        hint="Active tasks"
        icon={<IconTrendingUp className="h-5 w-5" />}
        accentClass="ring-amber-100"
        iconBgClass="bg-amber-50"
        iconColorClass="text-amber-700"
        surfaceClass="bg-[#fbf5ec]"
      />
      <DashboardKpiCard
        label="Completion"
        value={`${completionRate}%`}
        hint={`${doneCount} of ${totalTasks} done`}
        icon={<IconTarget className="h-5 w-5" />}
        accentClass="ring-emerald-100"
        iconBgClass="bg-emerald-50"
        iconColorClass="text-emerald-600"
        surfaceClass="bg-[#eff7f1]"
      />
    </section>
  );
}
