export function DueDateIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3.25" y="4.75" width="17.5" height="16" rx="3" stroke="currentColor" strokeWidth="1.65" />
      <path d="M3.75 9.75h16.5M8 3v3.5M16 3v3.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
      <path d="m9 15 2.1 2.1L15.5 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
