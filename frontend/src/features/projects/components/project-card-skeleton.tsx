export function ProjectCardSkeleton() {
  return (
    <div className="flex items-center gap-4 border-b border-neutral-100 bg-white px-4 py-4 animate-pulse sm:px-5">
      <div className="h-11 w-11 shrink-0 rounded-xl bg-neutral-100" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-4 w-48 max-w-full rounded bg-neutral-100" />
        <div className="h-3 w-3/5 rounded bg-neutral-100" />
      </div>
      <div className="hidden h-3 w-24 rounded bg-neutral-100 sm:block" />
    </div>
  );
}
