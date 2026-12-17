'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import {
  useOrganizations,
  useCurrentOrganization,
  useSwitchOrganization,
} from '@/features/organizations/hooks/useOrganizations';
import { useClickOutside } from '@/hooks/useClickOutside';
import { IconChevronDown, IconCheck } from '@/components/icons';

export function OrgSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useClickOutside(ref, close);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const { data: currentOrg, isLoading: currentLoading } = useCurrentOrganization();
  const { data: orgs, isLoading: orgsLoading } = useOrganizations();
  const switchOrg = useSwitchOrganization();

  function handleSwitch(orgId: string) {
    switchOrg.mutate(orgId);
    setIsOpen(false);
  }

  if (currentLoading) {
    return (
      <div className="h-11 animate-pulse rounded-xl bg-white/10" />
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex min-h-12 w-full items-center justify-between rounded-xl border border-white/15 bg-white/8 px-3 py-2 text-[13px] font-semibold text-white shadow-[0_8px_20px_rgba(8,31,35,0.12)] transition-[background-color,border-color] duration-200 hover:border-[#7bd9cb]/50 hover:bg-white/12 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7bd9cb]"
      >
        <div className="flex items-center gap-2.5 truncate">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#79d8cc] text-[11px] font-bold text-[#15363a] shadow-sm">
            {currentOrg?.name?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <span className="truncate">{currentOrg?.name ?? 'Select workspace'}</span>
        </div>
        <IconChevronDown
          className={`h-3.5 w-3.5 flex-shrink-0 text-[#a3c7c6] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen && (
        <>
        <button type="button" aria-label="Dismiss workspace picker" tabIndex={-1} onClick={close} className="fixed inset-0 z-40 w-screen cursor-default bg-[#0b2529]/45 md:hidden" />
        <div role="dialog" aria-label="Choose a workspace" className="animate-slide-up fixed bottom-0 left-0 z-50 max-h-[75dvh] w-screen overflow-y-auto rounded-t-3xl border border-neutral-200 bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-neutral-900 shadow-[0_-16px_50px_rgba(9,31,35,0.18)] md:absolute md:bottom-auto md:left-[calc(100%+20px)] md:right-auto md:top-0 md:w-[288px] md:animate-slide-down md:rounded-2xl md:p-3 md:shadow-[0_24px_60px_rgba(9,31,35,0.2)] motion-reduce:animate-none">
          <div className="mb-3 flex items-start justify-between gap-4 px-1 pt-1">
            <div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#448b88]">Workspaces</p><p className="mt-1 text-sm text-neutral-600">Choose where you want to work.</p></div>
            <button type="button" onClick={close} aria-label="Close workspace picker" className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-lg leading-none text-neutral-600 transition-colors hover:bg-neutral-200 focus-visible:outline-2 focus-visible:outline-primary-600 md:hidden">×</button>
          </div>
          {orgsLoading ? (
            <div className="space-y-2 px-3 py-2" role="status" aria-label="Loading workspaces"><span className="block h-10 w-full animate-pulse rounded-lg bg-neutral-100" /><span className="block h-10 w-4/5 animate-pulse rounded-lg bg-neutral-100" /></div>
          ) : (
            orgs?.map((org) => {
              const isCurrent = org.id === currentOrg?.id;
              return (
                <button
                  key={org.id}
                  onClick={() => !isCurrent && handleSwitch(org.id)}
                  disabled={isCurrent}
                  className={`mb-1 flex min-h-12 w-full items-center justify-between rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                    isCurrent
                      ? 'bg-[#e8f6f1] font-semibold text-[#136b66]'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <div className={`flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-bold ${
                      isCurrent ? 'bg-primary-600 text-white' : 'bg-neutral-200 text-neutral-600'
                    }`}>
                      {org.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="truncate">{org.name}</span>
                  </div>
                  {isCurrent && (
                    <IconCheck className="h-4 w-4 flex-shrink-0 text-primary-600" />
                  )}
                </button>
              );
            })
          )}
          <Link href="/organizations" onClick={close} className="mt-2 flex min-h-11 items-center border-t border-neutral-100 px-3 pt-2 text-sm font-medium text-[#137a73] hover:text-[#0c5c57] focus-visible:outline-2 focus-visible:outline-primary-600">Manage workspaces <span aria-hidden="true" className="ml-auto">↗</span></Link>
        </div>
        </>
      )}
    </div>
  );
}
