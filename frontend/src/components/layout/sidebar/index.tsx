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
import { X } from 'lucide-react';
import { matchTasksSubNav } from '@/features/tasks/lib/task-subnav-match';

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
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-[linear-gradient(165deg,#10272e_0%,#173d40_58%,#16464a_100%)] text-white shadow-xl transition-[transform,width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:relative md:translate-x-0 md:shadow-[8px_0_32px_rgba(17,52,55,0.12)] ${sidebarCollapsed ? 'md:w-[76px]' : 'md:w-[264px]'} ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className={`flex h-16 shrink-0 items-center gap-2.5 pl-5 pr-3 ${sidebarCollapsed ? 'md:justify-center md:px-2' : ''}`}>
          <Link href="/dashboard" className="inline-flex min-h-11 items-center" aria-label="TaskForge dashboard"><Wordmark inverse className={`text-[21px] ${sidebarCollapsed ? 'md:hidden' : ''}`} /><span className={`hidden text-xl font-bold tracking-tight text-[#7ee1d0] ${sidebarCollapsed ? 'md:inline' : ''}`} aria-hidden="true">T</span></Link>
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
                    <div key={item.href} className={sidebarCollapsed ? 'md:hidden' : ''}><NavItem
                      href={item.href}
                      label={item.label}
                      icon={item.icon}
                      isActive={isActive}
                      onClick={closeMobileSidebar}
                      subLinks={item.subLinks}
                      subLinkIsActive={
                        item.href === '/tasks'
                          ? (subHref) => matchTasksSubNav(pathname, searchParams, subHref)
                          : undefined
                      }
                    /></div>
                    {sidebarCollapsed && <div className="hidden md:block" key={`${item.href}-compact`}><NavItem href={item.href} label={item.label} icon={item.icon} isActive={isActive} collapsed /></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

      </aside>
    </>
  );
}
