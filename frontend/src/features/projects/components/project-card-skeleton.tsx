export function ProjectCardSkeleton() {
  return (
    <div className="flex min-h-40 flex-col justify-between gap-6 rounded-2xl border border-neutral-200/80 bg-white p-5 shadow-xs animate-pulse sm:min-h-44 sm:p-7">
      <div className="flex gap-4 sm:gap-5">
        <div className="h-12 w-12 shrink-0 rounded-xl bg-neutral-100 sm:h-14 sm:w-14" />
        <div className="flex-1 space-y-3 pt-0.5">
          <div className="h-2.5 w-16 rounded bg-neutral-100" />
          <div className="h-5 w-48 max-w-full rounded bg-neutral-100" />
          <div className="h-3 w-3/5 rounded bg-neutral-100/90" />
        </div>
      </div>
      <div className="flex justify-between sm:pl-[4.5rem]">
        <div className="h-3 w-28 rounded bg-neutral-100" />
        <div className="h-3 w-16 rounded bg-neutral-100 sm:hidden" />
      </div>
    </div>
  );
}
