'use client';

import Link from 'next/link';
import { IconBolt } from '@/components/icons';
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

function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 text-[18px] font-semibold tracking-[-0.05em] ${inverted ? 'text-white' : 'text-[#142B3D]'}`}>
      <span className={`flex h-9 w-9 items-center justify-center rounded-[11px] ${inverted ? 'bg-[#43C3C0] text-[#0A2731]' : 'bg-[#1B5BAF] text-white'}`}>
        <IconBolt className="h-[19px] w-[19px]" />
      </span>
      TaskForge
    </span>
  );
}

export default function HomePage() {
  const status = useSessionGuard('guest');

  if (status === 'authenticated') return null;

  return (
    <div className="min-h-dvh bg-white text-[#142B3D]">
      <main>
        <section className="px-3 pb-4 pt-3 sm:px-6 sm:pt-6 lg:px-10 lg:pt-9" aria-labelledby="home-title">
          <div className="relative mx-auto max-w-[1480px] overflow-hidden rounded-[24px] bg-[#102A35] text-white sm:rounded-[30px]">
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute -right-36 -top-64 h-[620px] w-[620px] rounded-full border border-[#6FD2CA]/[0.13]" />
              <div className="absolute -right-16 -top-44 h-[470px] w-[470px] rounded-full border border-[#6FD2CA]/[0.12]" />
              <svg className="absolute bottom-0 left-0 h-[48%] w-full sm:h-[57%]" viewBox="0 0 1440 520" preserveAspectRatio="none" fill="none" role="presentation">
                <defs><linearGradient id="wave-glow" x1="0" y1="0" x2="1440" y2="0"><stop stopColor="#45CFCC" /><stop offset=".48" stopColor="#69F1DD" /><stop offset="1" stopColor="#26AFB4" /></linearGradient><filter id="wave-blur"><feGaussianBlur stdDeviation="11" /></filter></defs>
                <path d="M-80 380C170 395 360 530 610 345C860 158 1110 98 1530 245" stroke="url(#wave-glow)" strokeWidth="80" opacity=".24" filter="url(#wave-blur)" />
                <path d="M-80 360C170 380 360 505 610 330C860 155 1110 95 1530 245" stroke="url(#wave-glow)" strokeWidth="3" opacity=".9" />
                <path d="M-80 390C190 410 380 520 615 355C880 170 1130 120 1530 260" stroke="#77E0D3" strokeWidth="1" opacity=".36" />
                <path d="M-80 415C190 430 380 535 625 370C900 185 1140 135 1530 275" stroke="#77E0D3" strokeWidth="1" opacity=".2" />
              </svg>
            </div>

            <header className="relative z-10 mx-auto flex h-[76px] max-w-[1340px] items-center justify-between gap-3 px-5 sm:h-[90px] sm:px-9 lg:px-12">
              <nav className="hidden min-w-0 flex-1 items-center gap-8 text-[13px] font-medium text-[#C2D6D7] md:flex" aria-label="Main navigation">
                <a href="#workspace" className="transition hover:text-white">Workspace</a>
                <a href="#why-taskforge" className="transition hover:text-white">How it works</a>
              </nav>
              <Link href="/" aria-label="TaskForge home" className="min-w-0 md:flex-1 md:text-center"><Brand inverted /></Link>
              <div className="flex flex-1 items-center justify-end gap-3 sm:gap-5">
                <Link href="/login" className="hidden min-h-11 items-center text-[13px] font-semibold text-[#C2D6D7] transition hover:text-white sm:inline-flex">Sign in</Link>
                <Link href="/register" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-[#73D5C9] px-4 text-[12px] font-semibold text-[#0C3038] shadow-[0_5px_20px_rgba(59,190,181,0.15)] transition hover:bg-[#91E5D8] sm:px-5 sm:text-[13px]">Get started <span aria-hidden="true" className="ml-2">↗</span></Link>
              </div>
            </header>

            <div className="relative z-10 mx-auto flex min-h-[520px] max-w-[900px] flex-col items-center px-6 pb-48 pt-14 text-center sm:min-h-[590px] sm:pb-52 sm:pt-20 lg:pt-24">
              <p className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#A6D8D1]/25 bg-white/[0.06] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B9D9D6] sm:text-[12px]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#60D2C4]" /> A clearer view of the work
              </p>
              <h1 id="home-title" className="max-w-[850px] text-[clamp(2.85rem,6.5vw,5.75rem)] font-medium leading-[1.03] tracking-[-0.075em] text-[#F7FAF8]">
                Make work <span className="text-[#76D7CA]">visible.</span><br />Move it forward.
              </h1>
              <p className="mt-6 max-w-[560px] text-[16px] leading-[1.7] text-[#B7CDD0] sm:text-[18px]">Projects, tasks, and the people responsible, together in one workspace.</p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Link href="/register" className="inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#73D5C9] px-7 text-[14px] font-semibold text-[#0C3038] shadow-[0_5px_20px_rgba(59,190,181,0.18)] transition hover:bg-[#91E5D8]">Create a workspace <span aria-hidden="true" className="ml-3">↗</span></Link>
                <Link href="/login" className="inline-flex min-h-[50px] items-center justify-center rounded-full border border-white/35 px-7 text-[14px] font-semibold text-white transition hover:bg-white/10">Sign in</Link>
              </div>
            </div>
            <div className="absolute bottom-8 left-0 right-0 z-10 flex items-center justify-center gap-3 px-5 text-center text-[11px] font-medium uppercase tracking-[0.14em] text-[#9AB7BB] sm:bottom-10 sm:text-[12px]">
              <span className="h-px w-8 bg-[#9AB7BB]/45" /> Built for the work between ideas and done <span className="h-px w-8 bg-[#9AB7BB]/45" />
            </div>
          </div>
        </section>

        <section id="workspace" className="mx-auto grid max-w-[1380px] items-center gap-12 px-6 py-20 sm:px-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-20 lg:px-12 lg:py-28" aria-labelledby="workspace-title">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#287B83]">The workspace</p>
            <h2 id="workspace-title" className="mt-4 max-w-[480px] text-[clamp(2.35rem,4vw,3.85rem)] font-medium leading-[1.08] tracking-[-0.065em] text-[#142B3D]">The whole project, in view.</h2>
            <p className="mt-5 max-w-[430px] text-[16px] leading-[1.75] text-[#58707D]">Plan the work, move tasks across a board, and keep your team on the same page as plans change.</p>
            <Link href="/register" className="mt-7 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#125E75] hover:underline">Start with a workspace <span aria-hidden="true">↗</span></Link>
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

        <section id="why-taskforge" className="bg-white px-3 pb-10 sm:px-6 lg:px-10" aria-labelledby="why-title">
          <div className="mx-auto max-w-[1480px] overflow-hidden rounded-[24px] bg-[linear-gradient(135deg,#143943,#1A5050)] px-6 py-16 text-white sm:rounded-[30px] sm:px-10 lg:px-16 lg:py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#77D7CA]">How it works</p><h2 id="why-title" className="mt-3 text-[clamp(2rem,3.5vw,3rem)] font-medium tracking-[-0.06em]">A simpler way to keep moving.</h2></div><p className="max-w-[380px] text-[14px] leading-relaxed text-[#B8D1D1]">A focused set of tools for planning, ownership, and progress.</p></div>
            <div className="mt-9 grid gap-3 md:grid-cols-3">
              {features.map((feature) => <div key={feature.number} className="min-h-[210px] rounded-[17px] border border-white/15 bg-white/[0.075] px-7 py-7 shadow-[0_12px_35px_rgba(9,34,40,0.08)] sm:px-8 sm:py-8"><span className="text-[12px] font-semibold text-[#7DE0D3]">{feature.number} /</span><h3 className="mt-7 text-[21px] font-semibold tracking-[-0.045em] text-white">{feature.title}</h3><p className="mt-2 max-w-[315px] text-[14px] leading-[1.65] text-[#BED2D1]">{feature.description}</p></div>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E7EDEA] px-6 py-7 sm:px-10"><div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-4 text-[13px] text-[#7B8C94] sm:flex-row sm:items-center"><Brand /><span>© {new Date().getFullYear()} TaskForge</span></div></footer>
    </div>
  );
}
