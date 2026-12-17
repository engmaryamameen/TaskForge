'use client';

interface DashboardKpiCardProps {
  label: string;
  value: string | number;
  hint: string;
  icon: React.ReactNode;
  accentClass?: string;
  iconBgClass?: string;
  iconColorClass?: string;
  surfaceClass?: string;
}

export function DashboardKpiCard({
  label,
  value,
  hint,
  icon,
  accentClass = 'ring-primary-100',
  iconBgClass = 'bg-primary-50',
  iconColorClass = 'text-primary-600',
  surfaceClass = 'bg-primary-50/45',
}: DashboardKpiCardProps) {
  return (
    <div className={`group relative flex h-full min-h-[150px] flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200/70 p-5 shadow-xs transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-medium ${surfaceClass}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold tracking-tight text-neutral-700">{label}</p>
          <p className="mt-4 text-[2.35rem] font-bold leading-none tabular-nums tracking-[-0.045em] text-neutral-900">{value}</p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/75 ${iconBgClass} ring-1 ${accentClass} transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105`}
        >
          <span className={iconColorClass}>{icon}</span>
        </div>
      </div>
      <p className="mt-3 text-[13px] font-medium leading-snug text-neutral-600">{hint}</p>
    </div>
  );
}
