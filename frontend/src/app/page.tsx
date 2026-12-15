'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Wordmark } from '@/components/brand/wordmark';
import { useSessionGuard } from '@/features/auth/hooks/useSessionGuard';

const sampleColumns = [
  { name: 'To do', count: '02', accent: '#DAB079', card: 'Shape the project brief', owner: 'MA' },
  { name: 'In progress', count: '01', accent: '#69B9C1', card: 'Review the new flow', owner: 'SK' },
  { name: 'Done', count: '03', accent: '#93C6A8', card: 'Confirm the scope', owner: 'AR' },
];

const features = [
  { number: '01', title: 'A place for every project', description: 'Keep the brief, team, and work in one workspace.' },
  { number: '02', title: 'Tasks with clear owners', description: 'See what is next, who owns it, and where it stands.' },
  { number: '03', title: 'Work together in context', description: 'Updates and notifications stay close to the work.' },
];

export default function HomePage() {
  const status = useSessionGuard('guest');
  const [showFloatingNav, setShowFloatingNav] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const updateNavigation = () => setShowFloatingNav((headerRef.current?.getBoundingClientRect().bottom ?? 0) <= 8);
    updateNavigation();
    window.addEventListener('scroll', updateNavigation, { passive: true });
    return () => window.removeEventListener('scroll', updateNavigation);
  }, []);

  if (status === 'authenticated') return null;

  return (
    <div className="public-home min-h-dvh bg-[linear-gradient(180deg,#0C111D_0%,#1E5D5C_1024px)] text-white">
        <nav aria-label="Floating navigation" aria-hidden={!showFloatingNav} inert={!showFloatingNav} className={`public-floating-nav fixed inset-x-3 top-3 z-50 mx-auto flex min-h-14 w-[calc(100vw-24px)] items-center justify-between gap-2 rounded-full p-1.5 pl-4 text-white transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:top-5 sm:min-h-[72px] sm:w-[calc(100vw-48px)] sm:px-2 sm:pl-7 lg:w-[calc(100vw-96px)] lg:max-w-[1652px] ${showFloatingNav ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-3 scale-[0.985] opacity-0'}`}>
          <Link href="/" aria-label="TaskForge home" className="inline-flex min-h-10 shrink-0 items-center"><Wordmark inverse className="text-[17px] sm:text-[24px]" /></Link>
          <div className="ml-auto flex items-center gap-2 sm:gap-7">
            <a href="#workspace" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]">Product</a>
            <a href="#why-taskforge" aria-label="How it works" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]"><span className="sm:hidden">How</span><span className="hidden sm:inline">How it works</span></a>
          </div>
          <div className="flex items-center gap-4 sm:gap-6 lg:ml-8">
            <Link href="/login" className="public-nav-link hidden min-h-10 shrink-0 items-center text-[14px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white md:inline-flex">Sign in</Link>
            <Link href="/register" className="public-primary-button inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-3 text-[12px] font-semibold text-[#0C3038] sm:min-h-12 sm:px-6 sm:text-[14px]">Get started<span aria-hidden="true" className="public-arrow-icon ml-2 hidden sm:inline-block" /></Link>
          </div>
        </nav>
      <main>
        <section className="w-full lg:min-h-[1024px]" aria-labelledby="home-title">
          <div className="relative w-full overflow-hidden lg:min-h-[1024px]">
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="public-hero-art" />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0C111D]/30 via-transparent to-transparent" />
            </div>

            <header ref={headerRef} className="relative z-10 mx-auto flex h-[76px] max-w-[1440px] items-center gap-5 px-5 sm:h-[90px] sm:px-9 lg:px-12">
              <Link href="/" aria-label="TaskForge home" className="shrink-0"><Wordmark inverse className="text-[22px] sm:text-[24px]" /></Link>
              <nav className="ml-auto hidden items-center gap-8 text-[13px] font-medium text-[#C2D6D7] md:flex" aria-label="Main navigation">
                <a href="#workspace" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">Product</a>
                <a href="#why-taskforge" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">How it works</a>
              </nav>
              <div className="ml-auto flex items-center justify-end gap-3 sm:gap-5 md:ml-3 lg:ml-8">
                <Link href="/login" className="public-nav-link hidden min-h-11 items-center text-[13px] font-semibold text-[#C2D6D7] transition-colors duration-300 hover:text-white sm:inline-flex">Sign in</Link>
                <Link href="/register" className="public-primary-button inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 text-[12px] font-semibold text-[#0C3038] sm:px-5 sm:text-[13px]">Get started<span aria-hidden="true" className="public-arrow-icon ml-2" /></Link>
              </div>
            </header>

            <div className="relative z-10 mx-auto flex min-h-[440px] max-w-[1024px] flex-col items-center px-6 pb-32 pt-16 text-center sm:min-h-[520px] sm:pb-36 sm:pt-20 lg:px-0 lg:pt-[145px]">
              <h1 id="home-title" className="public-hero-heading w-full text-[clamp(2.25rem,10vw,4.5rem)]">
                Make work visible.<br />Move it forward.
              </h1>
              <p className="mt-6 max-w-[560px] text-[16px] leading-[1.7] text-[#B7CDD0] sm:text-[18px]">Projects, tasks, and the people responsible, together in one workspace.</p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link href="/register" className="public-primary-button inline-flex min-h-[50px] items-center justify-center rounded-full px-7 text-[14px] font-semibold text-[#0C3038]">Create a workspace<span aria-hidden="true" className="public-arrow-icon ml-3" /></Link>
                <Link href="/login" className="public-secondary-button inline-flex min-h-[50px] items-center justify-center rounded-full px-7 text-[14px] font-semibold text-white">Sign in</Link>
              </div>
            </div>
          </div>
        </section>

        <section id="why-taskforge" className="scroll-mt-24 px-3 sm:px-6 lg:px-10" aria-labelledby="why-title">
          <div className="mx-auto max-w-[1480px] overflow-hidden border-t border-white/10 px-6 pb-14 pt-12 sm:px-10 lg:px-16 lg:pb-10 lg:pt-14">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#77D7CA]">How it works</p><h2 id="why-title" className="mt-3 text-[clamp(2rem,3.5vw,3rem)] font-medium tracking-[-0.06em]">A simpler way to keep moving.</h2></div><p className="max-w-[380px] text-[14px] leading-relaxed text-[#B8D1D1]">A focused set of tools for planning, ownership, and progress.</p></div>
            <div className="mt-9 grid gap-3 md:grid-cols-3">
              {features.map((feature) => <div key={feature.number} className="min-h-[210px] rounded-[17px] border border-white/15 bg-white/[0.075] px-7 py-7 shadow-[0_12px_35px_rgba(9,34,40,0.08)] sm:px-8 sm:py-8"><span className="text-[12px] font-semibold text-[#7DE0D3]">{feature.number} /</span><h3 className="mt-7 text-[21px] font-semibold tracking-[-0.045em] text-white">{feature.title}</h3><p className="mt-2 max-w-[315px] text-[14px] leading-[1.65] text-[#BED2D1]">{feature.description}</p></div>)}
            </div>
          </div>
        </section>
        <section id="workspace" className="mx-auto grid max-w-[1380px] scroll-mt-24 items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20 lg:px-12 lg:py-14" aria-labelledby="workspace-title">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#8AE0D4]">The workspace</p>
            <h2 id="workspace-title" className="mt-4 max-w-[480px] text-[clamp(2.35rem,4vw,3.85rem)] font-medium leading-[1.08] tracking-[-0.065em] text-white">The whole project, in view.</h2>
            <p className="mt-5 max-w-[430px] text-[16px] leading-[1.75] text-[#C0D8D8]">Plan the work, move tasks across a board, and keep your team on the same page as plans change.</p>
            <Link href="/register" className="public-arrow-link mt-7 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#A5EEE1] hover:underline">Start with a workspace<span aria-hidden="true" className="public-arrow-icon" /></Link>
          </div>

          <div className="rounded-[22px] border border-[#DCE7E5] bg-[#F7FAF9] p-3 shadow-[0_25px_70px_rgba(19,45,55,0.09)] sm:p-5" aria-label="Sample project board">
            <div className="overflow-hidden rounded-[15px] border border-[#DFE7E5] bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-[#E9EEEC] px-4 py-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#DDEFEA] text-[15px] font-bold text-[#2D766E]">W</span>
                  <div className="min-w-0"><p className="truncate text-[14px] font-semibold text-[#1C3442]">Website refresh</p><p className="text-[11px] text-[#7C919A]">Project board · Sample data</p></div>
                </div>
                <span className="hidden rounded-full border border-[#DCE9E5] px-3 py-1 text-[11px] font-medium text-[#51766F] sm:inline-flex">Board view</span>
              </div>
              <div className="grid gap-2.5 p-3 sm:grid-cols-3 sm:gap-3 sm:p-5">
                {sampleColumns.map((column) => (
                  <div key={column.name} className="rounded-[11px] bg-[#F3F6F5] p-3">
                    <div className="mb-4 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.07em] text-[#56717A]"><span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: column.accent }} />{column.name}</span><span className="text-[#93A5AA]">{column.count}</span></div>
                    <div className="rounded-[9px] border border-[#E2EAE7] bg-white p-3 shadow-[0_2px_6px_rgba(19,45,55,0.035)]">
                      <span className="mb-2 block h-1 w-8 rounded-full" style={{ backgroundColor: column.accent }} />
                      <p className="min-h-10 text-[13px] font-medium leading-snug text-[#203947]">{column.card}</p>
                      <div className="mt-5 flex items-center justify-between"><span className="text-[11px] text-[#81939A]">Website refresh</span><span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E0EBE9] text-[9px] font-bold text-[#3E6F6C]">{column.owner}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer className="border-t border-white/15 px-6 py-7 sm:px-10"><div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 text-[13px] text-[#ACC7C8] sm:flex-row sm:items-center"><Wordmark inverse className="text-[20px]" /><span>© {new Date().getFullYear()} TaskForge</span></div></footer>
    </div>
  );
}
