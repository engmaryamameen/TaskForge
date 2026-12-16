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
  { icon: 'projects', title: 'Projects with a clear home', description: 'Give the brief, the work, and the people responsible one place to live.' },
  { icon: 'boards', title: 'A board that shows progress', description: 'Move tasks through each stage and see what needs attention next.' },
  { icon: 'tasks', title: 'Ownership at every step', description: 'Assign work and due dates so the next move is never a guess.' },
  { icon: 'activity', title: 'Updates close to the work', description: 'Follow task activity and notifications without losing the context.' },
];

const productAreas = [
  { name: 'Projects', icon: 'projects' },
  { name: 'Boards', icon: 'boards' },
  { name: 'Tasks', icon: 'tasks' },
  { name: 'Activity', icon: 'activity' },
];

const setupSteps = [
  { number: '01', title: 'Create your workspace', description: 'Set up your account and give your team a place to work.' },
  { number: '02', title: 'Shape a project', description: 'Add the work, set priorities, and make ownership clear.' },
  { number: '03', title: 'Keep work moving', description: 'Move tasks across the board and follow every update.' },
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
        <nav aria-label="Floating navigation" aria-hidden={!showFloatingNav} inert={!showFloatingNav} className={`public-floating-nav fixed inset-x-0 top-0 z-50 mx-auto flex min-h-[76px] w-full items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 text-white transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:min-h-[90px] sm:px-9 md:inset-x-6 md:top-5 md:min-h-[72px] md:w-[calc(100vw-48px)] md:rounded-full md:border md:py-1.5 md:pl-7 md:pr-2 lg:w-[calc(100vw-96px)] lg:max-w-[1652px] ${showFloatingNav ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-3 scale-[0.985] opacity-0'}`}>
          <Link href="/" aria-label="TaskForge home" className="inline-flex min-h-11 shrink-0 items-center"><Wordmark inverse className="text-[22px] sm:text-[24px]" /></Link>
          <div className="ml-auto hidden items-center gap-7 md:flex">
            <a href="#workspace" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]">Product</a>
            <a href="#why-taskforge" aria-label="How it works" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]"><span className="sm:hidden">How</span><span className="hidden sm:inline">How it works</span></a>
          </div>
          <div className="flex items-center gap-3 sm:gap-5 md:gap-6 lg:ml-8">
            <Link href="/login" className="public-nav-link hidden min-h-11 shrink-0 items-center text-[13px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:inline-flex md:text-[14px]">Sign in</Link>
            <Link href="/register" className="public-primary-button inline-flex min-h-11 shrink-0 items-center justify-center rounded-full px-4 text-[12px] font-semibold text-[#0C3038] sm:px-5 sm:text-[13px] md:min-h-12 md:px-6 md:text-[14px]">Get started<span aria-hidden="true" className="public-arrow-icon ml-2" /></Link>
          </div>
        </nav>
      <main>
        <section className="min-h-[800px] w-full sm:min-h-[1024px]" aria-labelledby="home-title">
          <div className="relative min-h-[800px] w-full overflow-hidden sm:min-h-[1024px]">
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

            <div className="relative z-10 mx-auto flex max-w-[1024px] flex-col items-center px-6 pb-32 pt-[104px] text-center sm:min-h-[520px] sm:pb-36 sm:pt-20 lg:px-0 lg:pt-[145px]">
              <h1 id="home-title" className="public-hero-heading w-full">
                Make work visible.<br />Move it forward.
              </h1>
              <p className="public-hero-description mt-[26px] max-w-[310px] text-[12px] leading-[20px] text-[#B7CDD0] sm:mt-6 sm:max-w-[560px] sm:text-[18px] sm:leading-[1.7]"><span className="sm:hidden">Projects, tasks, and people in one workspace.</span><span className="hidden sm:inline">Projects, tasks, and the people responsible, together in one workspace.</span></p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-2 sm:mt-9 sm:gap-3">
                <Link href="/register" className="public-primary-button inline-flex min-h-[50px] items-center justify-center rounded-full px-7 text-[14px] font-semibold text-[#0C3038]">Create a workspace<span aria-hidden="true" className="public-arrow-icon ml-3" /></Link>
                <Link href="/login" className="public-secondary-button inline-flex min-h-[50px] items-center justify-center rounded-full px-7 text-[14px] font-semibold text-white">Sign in</Link>
              </div>
            </div>
            <div className="absolute bottom-[46px] left-1/2 z-10 mx-auto flex w-full max-w-[650px] -translate-x-1/2 flex-col items-center px-4 text-center lg:w-[584px] lg:max-w-none lg:px-0">
              <p className="public-hero-supporting text-[15px] leading-[30px] lg:text-[18px]">Everything in one workspace</p>
              <ul className="mt-[25px] flex flex-wrap items-center justify-center gap-x-3 gap-y-3 text-[#C9D8D6] sm:gap-x-8">
                {productAreas.map((area) => (
                  <li key={area.name} className="inline-flex min-h-8 items-center gap-1.5 text-[12px] font-semibold tracking-[-0.025em] sm:gap-2 sm:text-[15px]">
                    <span aria-hidden="true" className={`public-feature-icon public-feature-icon--${area.icon}`} />
                    <span>{area.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section id="why-taskforge" className="scroll-mt-24 px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-12" aria-labelledby="why-title">
          <div className="mx-auto max-w-[1200px]">
            <div className="text-center">
              <h2 id="why-title" className="text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.045em] text-[#F5FAF8]">Everything in its place.</h2>
              <p className="mx-auto mt-3 max-w-[560px] text-[15px] leading-[1.7] text-[#BBD2D0] sm:text-[18px]">Plan the work, make ownership clear, and follow progress as it happens.</p>
            </div>
            <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-7 xl:gap-x-12 xl:gap-y-8">
              {features.map((feature) => (
                <article key={feature.title} className="public-capability-card min-h-[192px] rounded-[20px] px-6 py-6 sm:px-8 sm:py-7">
                  <span aria-hidden="true" className={`public-feature-icon public-feature-icon--large public-feature-icon--${feature.icon}`} />
                  <h3 className="mt-5 text-[19px] font-semibold leading-[1.3] tracking-[-0.025em] text-white sm:text-[20px]">{feature.title}</h3>
                  <p className="mt-2 max-w-[440px] text-[14px] leading-[1.65] text-[#C8DCDA] sm:text-[15px]">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="px-5 pb-8 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12" aria-labelledby="setup-title">
          <div className="mx-auto max-w-[1200px]">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#82DED3]">Getting started</p>
              <h2 id="setup-title" className="mt-3 text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.045em] text-[#F5FAF8]">A clear path from idea to done.</h2>
              <p className="mx-auto mt-3 max-w-[540px] text-[15px] leading-[1.7] text-[#BBD2D0] sm:text-[18px]">Start small. Your workspace grows with the work.</p>
            </div>
            <ol className="public-setup-steps mt-12 grid gap-8 md:mt-16 md:grid-cols-3 md:gap-10">
              {setupSteps.map((step) => (
                <li key={step.number} className="relative flex gap-5 md:block md:text-center">
                  <span className="public-setup-number flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold md:mx-auto md:h-14 md:w-14">{step.number}</span>
                  <div>
                    <h3 className="mt-0.5 text-[18px] font-semibold tracking-[-0.025em] text-white md:mt-6 md:text-[20px]">{step.title}</h3>
                    <p className="mt-1.5 max-w-[310px] text-[14px] leading-[1.65] text-[#BED5D3] md:mx-auto md:mt-3">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-12 flex justify-center md:mt-14">
              <Link href="/register" className="public-arrow-link inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#A5EEE1]">Create your workspace<span aria-hidden="true" className="public-arrow-icon" /></Link>
            </div>
          </div>
        </section>
        <section id="workspace" className="mx-auto grid max-w-[1380px] scroll-mt-24 items-center gap-12 px-6 pb-16 pt-8 sm:px-10 sm:pt-12 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20 lg:px-12 lg:py-14" aria-labelledby="workspace-title">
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
