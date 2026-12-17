import type { CSSProperties } from 'react';

type LogoProps = {
  className?: string;
  size?: number;
};

export function TaskForgeIcon({ className = '', size = 28 }: LogoProps) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <path d="M4 20.5 13.5 30 23 17.8" stroke="#76D7C4" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="19" y="7" width="20" height="8" rx="3" fill="#76D7C4" />
      <rect x="22" y="19" width="15" height="8" rx="3" fill="#76D7C4" />
    </svg>
  );
}

export function TaskForgeLogo({ className = '', size = 28 }: LogoProps) {
  const style = { '--taskforge-mark-size': `${size}px` } as CSSProperties;
  return (
    <span className={`taskforge-logo ${className}`} style={style} aria-label="TaskForge">
      <TaskForgeIcon size={size} />
      <span className="taskforge-logo__word"><span>Task</span><strong>Forge</strong></span>
    </span>
  );
}
