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
  const { sidebarOpen, setSidebarOpen } = useUIStore();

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
        className={`fixed inset-0 z-30 bg-neutral-900/50 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={closeMobileSidebar}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-white border-r border-neutral-200/80 transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-16 shrink-0 items-center gap-2.5 px-5">
          <Link href="/dashboard" className="inline-flex min-h-11 items-center"><Wordmark className="text-[21px]" /></Link>
          <button type="button" onClick={closeMobileSidebar} aria-label="Close navigation" className="ml-auto flex h-11 w-11 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100 md:hidden">
            <span aria-hidden>×</span>
          </button>
        </div>

        {/* Org switcher */}
        <div className="px-4 pb-2">
          <OrgSwitcher />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 pt-1">
          {navigation.map((group) => (
            <div key={group.section} className="mb-4">
              <p className="px-3 pb-2 pt-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-neutral-400">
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
                    <NavItem
                      key={item.href}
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
                    />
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
