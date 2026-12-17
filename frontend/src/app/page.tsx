'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Wordmark } from '@/components/brand/wordmark';
import { useSessionGuard } from '@/features/auth/hooks/useSessionGuard';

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

const connectionsSignInHref = `/login?redirect=${encodeURIComponent('/settings#connections')}`;

type ShowcaseReview = {
  slug: string;
  reviewType: 'planning' | 'collaboration' | 'delivery';
  perspective: string;
  headline: string;
  quote: string;
  isSample: boolean;
  reviewerName: string | null;
  reviewerTitle: string | null;
  reviewerOrganization: string | null;
};

type PublicPlan = { id: string; name: string; priceMonthly: number; maxMembers: number; maxProjects: number };
type BillingAvailability = { stripe: boolean; safepay: boolean };

function reviewPosition(index: number, active: number, total: number) {
  const distance = (index - active + total) % total;
  if (distance === 0) return 'public-review-card--active';
  if (distance === 1) return 'public-review-card--next';
  if (distance === total - 1) return 'public-review-card--previous';
  if (distance === 2) return 'public-review-card--far-next';
  if (distance === total - 2) return 'public-review-card--far-previous';
  return 'public-review-card--hidden';
}

export default function HomePage() {
  const status = useSessionGuard('guest');
  const [showFloatingNav, setShowFloatingNav] = useState(false);
  const [setupVisible, setSetupVisible] = useState(false);
  const [reviews, setReviews] = useState<ShowcaseReview[]>([]);
  const [reviewsState, setReviewsState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [plans, setPlans] = useState<PublicPlan[]>([]);
  const [plansState, setPlansState] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [billingAvailability, setBillingAvailability] = useState<BillingAvailability | null>(null);
  const [activeReview, setActiveReview] = useState(0);
  const reviewTouchStart = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const setupRef = useRef<HTMLOListElement>(null);
  const reviewRailRef = useRef<HTMLDivElement>(null);

  const showReview = useCallback((index: number) => {
    if (reviews.length > 0) setActiveReview((index + reviews.length) % reviews.length);
  }, [reviews.length]);

  useEffect(() => {
    const controller = new AbortController();
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    fetch(`${apiBase}/api/v1/billing/plans`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Plans unavailable'); return response.json() as Promise<{ success: boolean; data: PublicPlan[] }>; })
      .then((payload) => { if (!Array.isArray(payload.data) || payload.data.length === 0) throw new Error('Invalid plan catalog'); setPlans(payload.data); setPlansState('ready'); })
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) setPlansState('unavailable'); });
    fetch(`${apiBase}/api/v1/billing/availability`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Billing availability unavailable'); return response.json() as Promise<{ data: BillingAvailability }>; })
      .then((payload) => setBillingAvailability(payload.data))
      .catch(() => setBillingAvailability(null));
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const loadPage = async (page: number) => {
      const response = await fetch(`${apiBase}/api/v1/showcase/reviews?page=${page}&pageSize=12`, { signal: controller.signal });
      if (!response.ok) throw new Error('Reviews are unavailable');
      return response.json() as Promise<{ data: ShowcaseReview[]; meta: { totalPages: number } }>;
    };
    loadPage(1)
      .then(async (first) => {
        const remaining = await Promise.all(Array.from({ length: Math.max(0, first.meta.totalPages - 1) }, (_, index) => loadPage(index + 2)));
        if (controller.signal.aborted) return;
        setReviews([first, ...remaining].flatMap((page) => page.data));
        setReviewsState('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setReviewsState('unavailable');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (reviews.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      const rail = reviewRailRef.current;
      if (!rail || document.hidden || rail.matches(':focus-within')) return;
      const bounds = rail.getBoundingClientRect();
      if (bounds.bottom < 0 || bounds.top > window.innerHeight) return;
      showReview((activeReview + 1) % reviews.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [activeReview, reviews.length, showReview]);

  useEffect(() => {
    const updateNavigation = () => setShowFloatingNav((headerRef.current?.getBoundingClientRect().bottom ?? 0) <= 8);
    updateNavigation();
    window.addEventListener('scroll', updateNavigation, { passive: true });
    return () => window.removeEventListener('scroll', updateNavigation);
  }, []);

  useEffect(() => {
    const target = setupRef.current;
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => {
      setSetupVisible(entry.isIntersecting);
    }, { threshold: 0.18 });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('[data-public-reveal]');
    const cards = document.querySelectorAll<HTMLElement>('.public-capability-card');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sections.forEach((section) => section.classList.add('public-reveal--visible'));
      cards.forEach((card) => card.classList.add('public-capability-card--visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('public-reveal--visible', entry.isIntersecting);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    const cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle('public-capability-card--visible', entry.isIntersecting));
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    sections.forEach((section) => observer.observe(section));
    cards.forEach((card) => cardObserver.observe(card));
    return () => { observer.disconnect(); cardObserver.disconnect(); };
  }, []);

  if (status === 'authenticated') return null;

  return (
    <div className="public-home min-h-dvh bg-[linear-gradient(180deg,#0C111D_0%,#1E5D5C_1024px)] text-white">
        <nav aria-label="Floating navigation" aria-hidden={!showFloatingNav} inert={!showFloatingNav} className={`public-floating-nav fixed inset-x-0 top-0 z-50 mx-auto flex min-h-[76px] w-full items-center justify-between gap-2 rounded-none border-x-0 border-t-0 px-5 text-white transition-[opacity,transform] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:min-h-[90px] sm:px-9 md:inset-x-6 md:top-5 md:min-h-[72px] md:w-[calc(100vw-48px)] md:rounded-full md:border md:py-1.5 md:pl-7 md:pr-2 lg:w-[calc(100vw-96px)] lg:max-w-[1652px] ${showFloatingNav ? 'translate-y-0 scale-100 opacity-100' : 'pointer-events-none -translate-y-3 scale-[0.985] opacity-0'}`}>
          <Link href="/" aria-label="TaskForge home" className="inline-flex min-h-11 shrink-0 items-center"><Wordmark inverse className="text-[22px] sm:text-[24px]" /></Link>
          <div className="ml-auto hidden items-center gap-7 md:flex">
            <a href="#why-taskforge" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]">Product</a>
            <a href="#why-taskforge" aria-label="How it works" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]"><span className="sm:hidden">How</span><span className="hidden sm:inline">How it works</span></a>
            <a href="#reviews" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]">Reviews</a>
            <a href="#plans" className="public-nav-link inline-flex min-h-10 shrink-0 items-center text-[12px] font-medium text-[#D2E4E3] transition-colors duration-300 hover:text-white sm:text-[14px]">Plans</a>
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
                <a href="#why-taskforge" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">Product</a>
                <a href="#why-taskforge" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">How it works</a>
                <a href="#reviews" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">Reviews</a>
                <a href="#plans" className="public-nav-link inline-flex min-h-11 items-center transition-colors duration-300 hover:text-white">Plans</a>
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
              <p className="public-hero-description mt-[10px] max-w-[310px] text-[15px] leading-[20px] text-[#B7CDD0] sm:mt-1 sm:max-w-[560px] sm:text-[14px] sm:leading-[1.7]"><span className="sm:hidden">Projects, tasks, and people in one workspace.</span><span className="hidden sm:inline">Projects, tasks, and the people responsible, together in one workspace.</span></p>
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

        <section id="why-taskforge" data-public-reveal className="public-reveal scroll-mt-24 px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:px-12" aria-labelledby="why-title">
          <div className="mx-auto max-w-[1200px]">
            <div className="text-center">
              <h2 id="why-title" className="text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.045em] text-[#F5FAF8]">Everything in its place.</h2>
              <p className="mx-auto mt-0.5 max-w-[560px] text-[15px] leading-[1.7] text-[#BBD2D0] sm:text-[15px]">Plan the work, make ownership clear, and follow progress as it happens.</p>
            </div>
            <div className="mt-10 grid gap-4 overflow-x-clip md:mt-12 md:grid-cols-2 md:gap-7 xl:gap-x-12 xl:gap-y-8">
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
        <section data-public-reveal className="public-reveal px-5 pb-8 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12" aria-labelledby="setup-title">
          <div className="mx-auto max-w-[1200px]">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#82DED3]">Getting started</p>
              <h2 id="setup-title" className="mt-3 text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.2] tracking-[-0.045em] text-[#F5FAF8]">A clear path from idea to done.</h2>
              <p className="mx-auto mt-0.5 max-w-[540px] text-[15px] leading-[1.7] text-[#BBD2D0] sm:text-[15px]">Start small. Your workspace grows with the work.</p>
            </div>
            <ol ref={setupRef} className={`public-setup-steps mt-12 grid gap-8 md:mt-16 md:grid-cols-3 md:gap-10 ${setupVisible ? 'public-setup-steps--visible' : ''}`}>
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
        <section data-public-reveal className="public-reveal px-5 pb-8 pt-8 sm:px-8 sm:pb-12 sm:pt-12 lg:px-12" aria-labelledby="connections-title">
          <div className="mx-auto max-w-[1200px]">
            <div className="text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#82DED3]">Connected work</p>
              <h2 id="connections-title" className="mx-auto mt-3 max-w-[760px] text-[clamp(2.15rem,4.3vw,3.7rem)] font-medium leading-[1.08] tracking-[-0.055em] text-[#F5FAF8]">Keep the thread. <span className="text-[#91E8DA]">Move the work.</span></h2>
              <p className="mx-auto mt-0.5 max-w-[560px] text-[15px] leading-[1.7] text-[#BBD2D0] sm:text-[15px]">Connect the issue behind a task, then share its progress with your team.</p>
            </div>
            <div className="public-connections-list mx-auto mt-10 max-w-[840px] sm:mt-12">
              <Link href={connectionsSignInHref} className="public-connection-row" aria-label="Sign in to connect GitHub issues">
                <span aria-hidden="true" className="public-connection-icon public-connection-icon--github" />
                <div><h3>GitHub</h3><p>Link an issue to a task and see its current status.</p></div>
                <span className="public-connection-arrow public-arrow-icon" aria-hidden="true" />
              </Link>
              <Link href={connectionsSignInHref} className="public-connection-row" aria-label="Sign in to connect Slack notifications">
                <span aria-hidden="true" className="public-connection-icon public-connection-icon--slack" />
                <div><h3>Slack</h3><p>Send task updates to a channel connected by your workspace admin.</p></div>
                <span className="public-connection-arrow public-arrow-icon" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
        <section id="reviews" data-public-reveal className="public-reveal public-reviews relative overflow-hidden scroll-mt-24 py-20 sm:py-28" aria-labelledby="reviews-title">
          <div className="relative mx-auto max-w-[1200px]">
            <div className="mx-auto max-w-[900px] px-5 text-center sm:px-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.19em] text-[#9BDBD1]">From the team’s point of view</p>
              <h2 id="reviews-title" className="mt-4 text-[clamp(2.2rem,4.5vw,3.8rem)] font-medium leading-[1.08] tracking-[-0.055em] text-white">A clearer day, from every seat.</h2>
              <p className="mx-auto mt-0.5 max-w-[580px] text-[15px] leading-[1.7] text-[#C2DAD7] sm:text-[15px]">The same workspace, seen through planning, collaboration, and delivery.</p>
            </div>

            {reviewsState === 'loading' && <div className="public-review-grid mt-12" aria-label="Loading sample reviews">{[0, 1, 2].map((index) => <div key={index} className="public-review-skeleton h-64 animate-pulse rounded-[16px]" />)}</div>}
            {reviewsState === 'ready' && reviews.length > 0 && (
              <div ref={reviewRailRef} className="public-review-grid mt-12 sm:mt-16" onTouchStart={(event) => { reviewTouchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
                const start = reviewTouchStart.current;
                reviewTouchStart.current = null;
                if (start === null) return;
                const distance = event.changedTouches[0]?.clientX - start;
                if (Math.abs(distance) > 45) showReview(activeReview + (distance < 0 ? 1 : -1));
              }}>
                {reviews.map((review, index) => (
                  <article key={review.slug} data-review-type={review.reviewType} className={`public-review-card ${reviewPosition(index, activeReview, reviews.length)}`}>
                    <div className="flex items-center justify-between gap-3">
                      <span className="public-review-type">{review.reviewType}</span>
                      <span className="text-[11px] font-medium text-[#617D7B]">{review.isSample ? 'Sample review' : 'Customer review'}</span>
                    </div>
                    <span className="public-review-quote-mark" aria-hidden="true">“</span>
                    <div className="public-review-copy"><h3 className="public-review-headline">{review.headline}</h3><p className="public-review-body">{review.quote}</p><Link className="public-review-read-more" href={`/reviews?page=${Math.floor(index / 6) + 1}#${review.slug}`}>Read more<span aria-hidden="true" className="public-review-read-more-icon" /></Link></div>
                    <div className="public-review-byline"><span aria-hidden="true" className="public-review-avatar">{(review.reviewerName || review.perspective).slice(0, 1).toUpperCase()}</span><span><strong>{review.reviewerName || review.perspective}</strong><small>{review.reviewerName ? [review.reviewerTitle, review.reviewerOrganization].filter(Boolean).join(' · ') : 'Sample perspective'}</small></span></div>
                    {index !== activeReview && <button type="button" className="public-review-side-select" aria-label={`Show review: ${review.headline}`} onClick={() => showReview(index)} />}
                  </article>
                ))}
              </div>
            )}
            {reviewsState === 'ready' && reviews.length > 0 && <div className="mt-8 text-center"><Link href="/reviews" className="public-arrow-link inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#A5EEE1]">Browse all reviews<span aria-hidden="true" className="public-arrow-icon" /></Link></div>}
            {reviewsState === 'ready' && reviews.length === 0 && <div className="mx-auto mt-12 max-w-[560px] text-center"><p className="text-[16px] leading-relaxed text-[#C2DAD7]">No reviews have been published yet.</p><Link href="/reviews#share-review" className="public-arrow-link mt-4 inline-flex min-h-11 items-center gap-2 text-[14px] font-semibold text-[#A5EEE1]">Share your experience<span aria-hidden="true" className="public-arrow-icon" /></Link></div>}
            {reviewsState === 'unavailable' && <p className="mx-auto mt-12 max-w-[560px] text-center text-[15px] leading-relaxed text-[#C2DAD7]">Reviews are unavailable right now. Please try again later.</p>}
          </div>
        </section>

        <section id="plans" data-public-reveal className="public-reveal public-plans scroll-mt-24" aria-labelledby="plans-title">
          <div className="public-plans-inner">
            <div className="public-plans-heading">
              <p className="public-plans-eyebrow">Plans</p>
              <h2 id="plans-title">A plan for the way you work.</h2>
              <p>Start free. Add room for more people and projects as your work grows.</p>
            </div>
            {plansState === 'loading' && <div className="public-plans-grid" aria-label="Loading plans">{[0, 1, 2].map((index) => <div key={index} className="public-plan-skeleton" />)}</div>}
            {plansState === 'unavailable' && <p className="public-plans-status">Plan details are unavailable right now. You can still create a free workspace.</p>}
            {plansState === 'ready' && <div className="public-plans-grid">
              {plans.map((plan) => <article key={plan.id} className={`public-plan ${plan.id === 'pro' ? 'public-plan--featured' : ''}`}>
                {plan.id === 'pro' && <span className="public-plan-popular">Popular</span>}
                <div className="public-plan-mark" aria-hidden="true"><span className={`public-plan-mark-symbol public-plan-mark-symbol--${plan.id}`} /></div>
                <h3 className="public-plan-name">{plan.name}</h3>
                <p className="public-plan-price"><strong>${(plan.priceMonthly / 100).toFixed(0)}</strong><span> / month</span></p>
                <p className="public-plan-billing">{plan.id === 'free' ? 'Free to start' : billingAvailability?.stripe ? 'Secure checkout with Stripe' : 'Paid checkout is being prepared'}</p>
                <ul className="public-plan-features"><li>Up to {plan.maxMembers} members</li><li>Up to {plan.maxProjects} projects</li><li>{plan.id === 'enterprise' ? 'Complete project and task change history' : `${plan.id === 'pro' ? '6' : '3'} months of project and task change history`}</li><li>Projects, boards, and notifications</li></ul>
                <div className="public-plan-bottom">{plan.id === 'free' ? <Link href="/register" className="public-primary-button public-plan-button">Get started<span aria-hidden="true" className="public-arrow-icon" /></Link> : billingAvailability?.stripe ? <Link href={`/login?redirect=${encodeURIComponent(`/billing?plan=${plan.id}`)}`} className="public-primary-button public-plan-button">Choose {plan.name}<span aria-hidden="true" className="public-arrow-icon" /></Link> : <span className="public-plan-unavailable">Checkout unavailable</span>}</div>
              </article>)}
            </div>}
          </div>
        </section>

        <section data-public-reveal className="public-reveal public-final-cta" aria-labelledby="final-cta-title">
          <div className="public-final-cta-inner">
            <p className="public-final-cta-eyebrow">A clearer way to work</p>
            <h2 id="final-cta-title">Bring the next project into focus.</h2>
            <p>Make a space for your team, then build the work together. Start on the free plan with no payment details.</p>
            <Link href="/register" className="public-primary-button public-final-cta-button">Create your workspace<span aria-hidden="true" className="public-arrow-icon" /></Link>
          </div>
        </section>

      </main>

      <footer className="public-footer">
        <div className="public-footer-inner">
          <div className="public-footer-brand"><Wordmark inverse className="text-[22px]" /><p>Keep the work and the people behind it in view.</p></div>
          <nav aria-label="Footer navigation" className="public-footer-links"><a href="#why-taskforge">Product</a><a href="#plans">Plans</a><Link href="/reviews">Reviews</Link><Link href="/login">Sign in</Link></nav>
          <p className="public-footer-copyright">© {new Date().getFullYear()} TaskForge</p>
        </div>
      </footer>
    </div>
  );
}
