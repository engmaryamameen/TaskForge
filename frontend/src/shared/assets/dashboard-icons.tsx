type IconProps = { className?: string };

function Base({ children, className = 'h-5 w-5' }: IconProps & { children: React.ReactNode }) {
  return <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}

export function PriorityIcon(props: IconProps) {
  return <Base {...props}><path d="M4 19V12m5 7V8m5 11V5m5 14V3" /><path d="M2.75 19.75h18.5" /></Base>;
}

export function WorkspaceIcon(props: IconProps) {
  return <Base {...props}><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></Base>;
}

export function DeadlineIcon(props: IconProps) {
  return <Base {...props}><rect x="3" y="5" width="18" height="16" rx="2.5" /><path d="M7 3v4m10-4v4M3 10h18" /><path d="m9 16 2 2 4-4" /></Base>;
}

export function AssignmentIcon(props: IconProps) {
  return <Base {...props}><rect x="4" y="4" width="16" height="17" rx="2.5" /><path d="M8 3v3m8-3v3M8 11h8m-8 4h5" /></Base>;
}
