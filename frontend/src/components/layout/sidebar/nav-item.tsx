'use client';

import { useState, useRef, useEffect, useId } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { IconChevronRight } from '@/components/icons';

interface SubLink {
  href: string;
  label: string;
  badge?: string;
}

interface NavItemProps {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isActive: boolean;
  onClick?: () => void;
  badge?: number;
  subLinks?: SubLink[];
  collapsed?: boolean;
  /** When set, overrides default pathname matching for sub-links (e.g. query-aware Tasks links). */
  subLinkIsActive?: (href: string) => boolean;
}

function CollapsedNavLink({ href, label, icon: Icon, isActive, onClick }: Pick<NavItemProps, 'href' | 'label' | 'icon' | 'isActive' | 'onClick'>) {
  const tooltipId = useId();
  const [tooltipPosition, setTooltipPosition] = useState<{ top: number; left: number } | null>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);

  const showTooltip = () => {
    const rect = linkRef.current?.getBoundingClientRect();
    if (rect) setTooltipPosition({ top: rect.top + rect.height / 2, left: rect.right + 12 });
  };

  return (
    <>
      <Link
        ref={linkRef}
        href={href}
        onClick={onClick}
        onMouseEnter={showTooltip}
        onMouseLeave={() => setTooltipPosition(null)}
        onFocus={showTooltip}
        onBlur={() => setTooltipPosition(null)}
        aria-label={label}
        aria-describedby={tooltipPosition ? tooltipId : undefined}
        className={`group relative hidden min-h-12 items-center justify-center rounded-xl transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[#87e3d4] md:flex ${isActive ? 'text-[#a8f1e3]' : 'text-[#9bbabb] hover:text-[#a8f1e3] focus-visible:text-[#a8f1e3]'}`}
      >
        <span aria-hidden="true" className={`pointer-events-none absolute inset-0 rounded-xl bg-white/10 shadow-[inset_2px_0_0_#79d8cc] transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none ${isActive ? 'opacity-100' : '-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100'}`} />
        <Icon className="relative h-5 w-5 transition-colors duration-200" aria-hidden="true" />
      </Link>
      {tooltipPosition && createPortal(
        <span
          id={tooltipId}
          role="tooltip"
          className="pointer-events-none fixed z-50 -translate-y-1/2 whitespace-nowrap rounded-lg bg-[#193c3d] px-3 py-1.5 text-xs font-medium text-white shadow-[0_8px_24px_rgba(13,43,44,0.2)]"
          style={{ top: tooltipPosition.top, left: tooltipPosition.left }}
        >
          {label}
        </span>,
        document.body,
      )}
    </>
  );
}

export function NavItem({
  href,
  label,
  icon: Icon,
  isActive,
  onClick,
  badge,
  subLinks,
  collapsed = false,
  subLinkIsActive,
}: NavItemProps) {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(isActive);
  const contentRef = useRef<HTMLDivElement>(null);
  const [contentHeight, setContentHeight] = useState(0);

  useEffect(() => {
    if (isActive && subLinks?.length) {
      setExpanded(true);
    }
  }, [isActive, subLinks]);

  useEffect(() => {
    if (contentRef.current) {
      setContentHeight(contentRef.current.scrollHeight);
    }
  }, [expanded, subLinks]);

  const hasSubLinks = subLinks && subLinks.length > 0;

  if (collapsed) {
    return <CollapsedNavLink href={href} label={label} icon={Icon} isActive={isActive} onClick={onClick} />;
  }

  if (hasSubLinks) {
    return (
      <div>
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className={`flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200 ${
            isActive
              ? 'bg-white/12 text-white shadow-[inset_2px_0_0_#79d8cc]'
              : 'text-[#bed2d2] hover:bg-white/8 hover:text-white'
          }`}
        >
          <Icon className={`h-[18px] w-[18px] shrink-0 transition-colors ${isActive ? 'text-[#8be3d4]' : 'text-[#8dadb2] group-hover:text-[#8be3d4]'}`} />
          <span className={`flex-1 text-left ${isActive ? 'font-semibold' : ''}`}>{label}</span>
          {badge !== undefined && badge > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#76D7C4] px-1.5 text-[10px] font-bold tabular-nums text-[#112226]">{badge}</span>}
          <IconChevronRight
            className={`h-3.5 w-3.5 shrink-0 text-[#93b8b9] transition-transform duration-200 ${
              expanded ? 'rotate-90' : ''
            }`}
          />
        </button>

        <div
          className="overflow-hidden transition-all duration-300 ease-in-out"
          style={{ maxHeight: expanded ? contentHeight : 0 }}
        >
          <div ref={contentRef} className="ml-9 space-y-0 py-0.5 pl-1">
            {subLinks.map((sub) => {
              const subActive = subLinkIsActive
                ? subLinkIsActive(sub.href)
                : pathname === sub.href || pathname.startsWith(sub.href + '/');
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  onClick={onClick}
                  className={`flex min-h-9 items-center justify-between rounded-md px-2.5 py-1 text-[12.5px] transition-colors duration-150 ${
                    subActive
                      ? 'bg-white/10 font-semibold text-[#a8f1e3]'
                      : 'font-normal text-[#9fbcbc] hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {sub.label}
                  {sub.badge && (
                    <span className="rounded-full bg-primary-100 px-1.5 py-0.5 text-[9px] font-bold text-primary-700 uppercase">
                      {sub.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors duration-200 ${
        isActive ? 'bg-white/12 font-semibold text-white shadow-[inset_2px_0_0_#79d8cc]' : 'text-[#bed2d2] hover:bg-white/8 hover:text-white'
      }`}
    >
      <Icon className={`h-[18px] w-[18px] shrink-0 transition-colors ${isActive ? 'text-[#8be3d4]' : 'text-[#8dadb2]'}`} />
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#76D7C4] px-1.5 text-[10px] font-bold tabular-nums text-[#112226]">
          {badge}
        </span>
      )}
    </Link>
  );
}
