'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useUIStore } from '@/store/ui.store';
import { NavItem } from './nav-item';
import { OrgSwitcher } from './org-switcher';
import {
  IconHome,
  IconFolder,
  IconCheckSquare,
  IconUsers,
  IconActivity,
  IconSettings,
  IconUserCircle,
  IconStar,
  IconUserPlus,
  IconCreditCard,
} from '@/components/icons';
import { Wordmark } from '@/components/brand/wordmark';
import { TaskForgeIcon } from '@/components/brand/taskforge-logo';
import { LogOut, X } from 'lucide-react';
import { matchTasksSubNav } from '@/features/tasks/lib/task-subnav-match';
import { useTasks } from '@/features/tasks/hooks/useTasks';
import { useAuthStore } from '@/store/auth.store';
import { useLogout } from '@/features/auth/hooks/useAuth';

const navigation = [
  {
    section: 'Main',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: IconHome, exact: true },
      { href: '/projects', label: 'Projects', icon: IconFolder, exact: false },
      {
        href: '/tasks',
        label: 'Tasks',
        icon: IconCheckSquare,
        exact: false,
        subLinks: [
          { href: '/tasks', label: 'Board view' },
          { href: '/tasks?assignee=me', label: 'My tasks' },
        ],
      },
    ],
  },
  {
    section: 'Team',
    items: [
      { href: '/organizations', label: 'Organizations', icon: IconUsers, exact: true },
      { href: '/organizations#members', label: 'Members & invites', icon: IconUserPlus, exact: true },
      { href: '/activity', label: 'Activity', icon: IconActivity, exact: false },
    ],
  },
  {
    section: 'Account',
    items: [
      { href: '/dashboard#share-review', label: 'Write a review', icon: IconStar, exact: true },
      { href: '/billing', label: 'Billing & plans', icon: IconCreditCard, exact: false },
      { href: '/settings#profile', label: 'Profile', icon: IconUserCircle, exact: true },
      { href: '/settings', label: 'Settings', icon: IconSettings, exact: false },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [hash, setHash] = useState('');
  const { sidebarOpen, setSidebarOpen, sidebarCollapsed } = useUIStore();
  const user = useAuthStore((state) => state.user);
  const { data: taskPage } = useTasks({ limit: 100 });
  const openTaskCount = taskPage?.data?.filter((task) => task.status !== 'done').length;
  const logout = useLogout();

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [pathname]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSidebarOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen, setSidebarOpen]);

  function closeMobileSidebar() {
    setSidebarOpen(false);
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={`fixed inset-0 z-30 bg-[#102a2d]/52 transition-opacity duration-300 md:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMobileSidebar}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[250px] flex-col bg-[#112226] text-white shadow-xl transition-[transform,width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:relative md:translate-x-0 md:shadow-[8px_0_32px_rgba(17,52,55,0.12)] ${sidebarCollapsed ? 'md:w-[68px]' : 'md:w-[250px]'} ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className={`flex h-16 shrink-0 items-center gap-2.5 pl-5 pr-3 ${sidebarCollapsed ? 'md:justify-center md:px-2' : ''}`}>
          <Link href="/dashboard" className="inline-flex min-h-11 min-w-0 items-center overflow-hidden" aria-label="TaskForge dashboard">
            <span className={sidebarCollapsed ? 'md:hidden' : ''}><Wordmark inverse className="text-[21px]" /></span>
            {sidebarCollapsed && <span className="hidden md:flex"><TaskForgeIcon size={30} /></span>}
          </Link>
          <button type="button" onClick={closeMobileSidebar} aria-label="Close navigation" className="ml-auto flex h-11 w-11 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[#7ee1d0] md:hidden">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Org switcher */}
        <div className={`px-4 pb-2 ${sidebarCollapsed ? 'md:hidden' : ''}`}>
          <OrgSwitcher />
        </div>

        {/* Navigation */}
        <nav className={`flex-1 overflow-y-auto px-3 pt-2 [scrollbar-color:rgba(180,231,221,.35)_transparent] ${sidebarCollapsed ? 'md:px-2' : ''}`} aria-label="Workspace navigation">
          {navigation.map((group) => (
            <div key={group.section} className="mb-3 border-t border-white/10 first:border-t-0">
              <p className={`px-3 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#93b8b9] ${sidebarCollapsed ? 'md:sr-only' : ''}`}>
                {group.section}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const path = item.href.split('#')[0];
                  const itemHash = item.href.includes('#') ? `#${item.href.split('#')[1]}` : '';
                  const isActive = itemHash
                    ? pathname === path && hash === itemHash
                    : item.exact ? pathname === path && !hash : pathname.startsWith(path) && !hash;
                  return (
                    <div key={item.href}>
                    <div className={sidebarCollapsed ? 'md:hidden' : ''}><NavItem
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      isActive={isActive}
                      badge={item.href === '/tasks' ? openTaskCount : undefined}
                      onClick={closeMobileSidebar}
                      subLinks={item.subLinks}
                      subLinkIsActive={
                        item.href === '/tasks'
                          ? (subHref) => matchTasksSubNav(pathname, searchParams, subHref)
                          : undefined
                      }
                    /></div>
                    {sidebarCollapsed && <div className="hidden md:block"><NavItem href={item.href} label={item.label} icon={item.icon} isActive={isActive} collapsed /></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {user && <div className={`flex shrink-0 items-center gap-2 border-t border-white/10 px-4 py-3 ${sidebarCollapsed ? 'md:justify-center md:px-2' : ''}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#76D7C4] text-xs font-bold text-[#112226]" aria-hidden="true">{user.firstName.slice(0, 1)}{user.lastName.slice(0, 1)}</span>
          <div className={`min-w-0 flex-1 ${sidebarCollapsed ? 'md:hidden' : ''}`}><p className="truncate text-xs font-semibold text-white">{user.firstName} {user.lastName}</p><p className="truncate text-[11px] text-[#9FB3B7]">{user.email}</p></div>
          <button type="button" onClick={() => logout.mutate()} disabled={logout.isPending} aria-label="Sign out" title="Sign out" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#9FB3B7] transition-colors hover:bg-[#1B353B] hover:text-white focus-visible:outline-2 focus-visible:outline-[#76D7C4] ${sidebarCollapsed ? 'md:hidden' : ''}`}><LogOut size={17} aria-hidden="true" /></button>
        </div>}

      </aside>
    </>
  );
}
