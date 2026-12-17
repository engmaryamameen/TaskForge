function Line({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-lg bg-slate-200/80 ${className}`} aria-hidden="true" />;
}

export function AuthPageSkeleton() {
  return (
    <main className="flex min-h-screen items-center bg-white px-4 py-8 sm:px-8" role="status" aria-label="Loading account page" aria-busy="true">
      <span className="sr-only">Loading account page</span>
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:min-h-[680px] md:grid-cols-[46%_54%]">
        <div className="hidden space-y-8 bg-gradient-to-b from-[#16212b] to-[#205a58] p-12 md:block" aria-hidden="true">
          <Line className="h-7 w-40 bg-white/20" />
          <div className="space-y-4 pt-14"><Line className="h-12 w-3/4 bg-white/20" /><Line className="h-12 w-2/3 bg-white/20" /><Line className="h-5 w-4/5 bg-white/15" /></div>
        </div>
        <div className="space-y-7 px-6 py-10 sm:px-10 md:flex md:flex-col md:justify-center md:px-16" aria-hidden="true">
          <Line className="h-7 w-36 md:hidden" />
          <div className="space-y-3"><Line className="h-10 w-3/5" /><Line className="h-4 w-4/5" /></div>
          <div className="space-y-5 pt-4"><Line className="h-12 w-full" /><Line className="h-12 w-full" /><Line className="h-12 w-full" /></div>
          <Line className="h-12 w-full rounded-xl bg-teal-100" />
        </div>
      </div>
    </main>
  );
}
