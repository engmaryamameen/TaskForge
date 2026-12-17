'use client';

import { usePathname } from 'next/navigation';
import { useUIStore } from '@/store/ui.store';
import { useSocketStatus } from '@/hooks/useSocketStatus';
import { UserMenu } from './user-menu';
import { NotificationDropdown } from './notification-dropdown';
import { IconMenu } from '@/components/icons';
import { PanelLeftClose, PanelLeftOpen, Search, Plus, UserPlus } from 'lucide-react';
import { useDashboardModals } from '@/components/layout/dashboard-modals-context';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/organizations': 'Organizations',
  '/activity': 'Activity',
  '/settings': 'Settings',
  '/billing': 'Billing',
};

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith('/projects/')) return 'Project Details';
  for (const [path, title] of Object.entries(PAGE_TITLES)) {
    if (pathname.startsWith(path) && path !== '/') return title;
  }
  return 'Dashboard';
}

export function Topbar() {
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);
  const sidebarCollapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebarCollapsed = useUIStore((s) => s.toggleSidebarCollapsed);
  const { connected } = useSocketStatus();
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const { openProjectModal, openTaskModal, openInviteModal } = useDashboardModals();
  const openSearch = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));

  return (
    <header className="flex h-16 flex-shrink-0 items-center justify-between gap-4 border-b border-neutral-200 bg-white px-4 md:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 transition-colors md:hidden"
          aria-label="Toggle sidebar"
        >
          <IconMenu className="h-5 w-5" />
        </button>
        <button type="button" onClick={toggleSidebarCollapsed} className="hidden h-10 w-10 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-primary-600 md:flex" aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!sidebarCollapsed}>
          {sidebarCollapsed ? <PanelLeftOpen className="h-5 w-5" aria-hidden="true" /> : <PanelLeftClose className="h-5 w-5" aria-hidden="true" />}
        </button>

        <div className="hidden md:block">
          <h1 className="text-base font-semibold text-neutral-900">{pageTitle}</h1>
        </div>

        {!connected && (
          <span className="rounded-full bg-warning-50 px-2.5 py-1 text-[11px] font-medium text-warning-700 ring-1 ring-warning-500/20 animate-pulse">
            Reconnecting...
          </span>
        )}
      </div>

      <button type="button" onClick={openSearch} className="hidden min-h-10 w-full max-w-[320px] items-center gap-2 rounded-lg border border-slate-200 px-3 text-left text-sm text-slate-500 transition-colors hover:border-[#1F7A6E] lg:flex"><Search className="h-4 w-4"/><span className="flex-1 truncate">Search tasks, projects, teammates...</span><kbd className="rounded border border-slate-200 px-1.5 text-[11px]">⌘K</kbd></button>
      <div className="flex items-center gap-2">
        <button type="button" onClick={openProjectModal} className="hidden min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 xl:flex"><Plus size={15}/> New project</button>
        <button type="button" onClick={openTaskModal} className="hidden min-h-10 items-center gap-1.5 rounded-lg bg-[#1F7A6E] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#175F56] md:flex"><Plus size={15}/> New task</button>
        <button type="button" onClick={openInviteModal} className="hidden min-h-10 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-900 transition-colors hover:bg-slate-50 xl:flex"><UserPlus size={15}/> Invite</button>
        <NotificationDropdown />
        <UserMenu />
      </div>
    </header>
  );
}
