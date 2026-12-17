export function BoardGripIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <circle cx="6" cy="5" r="1.25" /><circle cx="14" cy="5" r="1.25" />
      <circle cx="6" cy="10" r="1.25" /><circle cx="14" cy="10" r="1.25" />
      <circle cx="6" cy="15" r="1.25" /><circle cx="14" cy="15" r="1.25" />
    </svg>
  );
}
