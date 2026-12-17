import { PageSkeleton } from './page-skeleton';

function Bar({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-md bg-slate-200/80 ${className}`} aria-hidden="true" />;
}

/** Mirrors the application frame while the session is being restored. */
export function WorkspaceShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-surface" role="status" aria-label="Opening your workspace" aria-busy="true">
      <span className="sr-only">Opening your workspace</span>
      <aside className="hidden w-64 shrink-0 space-y-7 border-r border-slate-200 bg-white px-5 py-7 md:block" aria-hidden="true">
        <Bar className="h-7 w-32" />
        <Bar className="h-12 w-full rounded-xl" />
        <div className="space-y-4 pt-3">
          <Bar className="h-3 w-14" />
          <Bar className="h-10 w-full rounded-lg" />
          <Bar className="h-10 w-4/5 rounded-lg" />
          <Bar className="h-10 w-5/6 rounded-lg" />
        </div>
        <div className="space-y-4 pt-3">
          <Bar className="h-3 w-20" />
          <Bar className="h-10 w-full rounded-lg" />
          <Bar className="h-10 w-4/5 rounded-lg" />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8" aria-hidden="true">
          <Bar className="h-5 w-28" />
          <div className="flex items-center gap-4"><Bar className="h-8 w-8 rounded-full" /><Bar className="h-8 w-8 rounded-full" /></div>
        </div>
        <main className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">
          <PageSkeleton variant="dashboard" />
        </main>
      </div>
    </div>
  );
}
