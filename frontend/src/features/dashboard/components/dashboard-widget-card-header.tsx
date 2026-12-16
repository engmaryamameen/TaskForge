'use client';

interface DashboardWidgetCardHeaderProps {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

/** Shared header row for bottom dashboard widgets (priority, workspace, deadlines, my work). */
export function DashboardWidgetCardHeader({
  icon,
  eyebrow,
  title,
  subtitle,
  action,
}: DashboardWidgetCardHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="mb-3 inline-flex text-primary-700" aria-hidden="true">{icon}</div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-700">{eyebrow}</p>
          <p className="mt-1 text-base font-semibold tracking-tight text-neutral-900">{title}</p>
          {subtitle ? (
            <p className="mt-1 text-xs leading-snug text-neutral-600">{subtitle}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0 pt-0.5">{action}</div> : null}
    </div>
  );
}
