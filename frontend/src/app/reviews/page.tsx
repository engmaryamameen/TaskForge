'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Wordmark } from '@/components/brand/wordmark';
import { useAuthStore } from '@/store/auth.store';
import { apiClient } from '@/lib/api/client';

type Review = { slug: string; reviewType: string; perspective: string; headline: string; quote: string; isSample: boolean; reviewerName: string | null; reviewerTitle: string | null; reviewerOrganization: string | null };
type ReviewResult = { data: Review[]; meta: { page: number; pageSize: number; total: number; totalPages: number } };

export default function ReviewsPage() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const { status: authStatus, _hasHydrated, user } = useAuthStore();
  const [reviewType, setReviewType] = useState<'planning' | 'collaboration' | 'delivery'>('planning');
  const [headline, setHeadline] = useState('');
  const [quote, setQuote] = useState('');
  const [reviewerTitle, setReviewerTitle] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitState, setSubmitState] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    const requested = Number(new URLSearchParams(window.location.search).get('page'));
    if (Number.isInteger(requested) && requested > 1) setPage(requested);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    fetch(`${apiBase}/api/v1/showcase/reviews?page=${page}&pageSize=6`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Reviews unavailable'); return response.json(); })
      .then((data: ReviewResult) => { setResult(data); setState('ready'); })
      .catch((error: unknown) => { if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error'); });
    return () => controller.abort();
  }, [page]);

  useEffect(() => {
    if (state !== 'ready' || !window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
  }, [state, result]);

  useEffect(() => {
    if (state !== 'ready' || !result?.data.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const grid = document.querySelector<HTMLElement>('.public-review-directory-grid');
    if (!grid) return;
    const cards = [...grid.querySelectorAll<HTMLElement>('.public-review-directory-card')];
    grid.dataset.animateReady = 'true';
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    }, { threshold: 0.12, rootMargin: '0px 0px 40px 0px' });
    cards.forEach((card) => observer.observe(card));
    return () => { observer.disconnect(); delete grid.dataset.animateReady; };
  }, [state, result]);

  function changePage(next: number) {
    setState('loading');
    setPage(next);
    window.history.replaceState(null, '', `/reviews?page=${next}`);
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitState('submitting');
    setSubmitError('');
    try {
      await apiClient.post('/showcase/reviews', { reviewType, headline: headline.trim(), quote: quote.trim(), reviewerTitle: reviewerTitle.trim() || undefined, consentToPublish: consent });
      setSubmitState('success');
    } catch (error: unknown) {
      const response = error as { response?: { data?: { message?: string | string[] } } };
      const message = response.response?.data?.message;
      setSubmitError(Array.isArray(message) ? message.join(', ') : message || 'Your review could not be submitted. Please try again.');
      setSubmitState('error');
    }
  }

  return <div className="public-review-directory min-h-dvh">
    <header className="public-review-directory-header">
      <Link href="/" aria-label="TaskForge home"><Wordmark className="text-[25px]" /></Link>
      <nav aria-label="Reviews navigation" className="flex items-center gap-5">
        <Link href="/" className="public-nav-link public-review-directory-nav-link">Home</Link>
        <Link href="/register" className="public-primary-button public-review-directory-cta">Get started<span aria-hidden="true" className="public-arrow-icon ml-2" /></Link>
      </nav>
    </header>
    <main className="public-review-directory-main">
      <div className="public-review-directory-intro">
        <div><p className="public-review-directory-eyebrow">Team perspectives</p><h1>Work looks different<br /><span>from every seat.</span></h1></div>
        <p>Short accounts of how teams plan, hand work over, and keep decisions close to the task. Sample entries are marked on each card.</p>
      </div>
      <div aria-live="polite" className="public-review-directory-results">
        {state === 'loading' && <div className="public-review-directory-grid" aria-label="Loading reviews">{[0, 1, 2].map((index) => <div key={index} className="public-review-directory-skeleton" aria-hidden="true"><span /><span /><span /><span /></div>)}</div>}
        {state === 'error' && <p role="alert" className="public-review-directory-status">Reviews are unavailable right now. Please try again later.</p>}
        {state === 'ready' && result?.data.length === 0 && <div className="public-review-directory-empty"><h2>No reviews yet.</h2><p>Be among the first to share what working in TaskForge feels like. Reviews appear here after approval.</p><div className="flex flex-wrap gap-4"><a href="#share-review" className="public-review-directory-cta">Add a review</a><Link href="/register" className="public-review-directory-empty-link">Get started</Link></div></div>}
        {state === 'ready' && result && result.data.length > 0 && <>
          <div className="public-review-directory-grid">
            {result.data.map((review) => <article id={review.slug} key={review.slug} className="public-review-directory-card">
              <div className="public-review-directory-card-top"><span className="public-review-type">{review.reviewType}</span><span>{review.isSample ? 'Sample review' : 'Customer review'}</span></div>
              <span className="public-review-directory-quote" aria-hidden="true">“</span>
              <h2>{review.headline}</h2>
              <p className="public-review-directory-body">{review.quote}</p>
              <div className="public-review-byline"><span aria-hidden="true" className="public-review-avatar">{(review.reviewerName || review.perspective).slice(0, 1).toUpperCase()}</span><span><strong>{review.reviewerName || review.perspective}</strong><small>{review.reviewerName ? [review.reviewerTitle, review.reviewerOrganization].filter(Boolean).join(' · ') : 'Sample perspective'}</small></span></div>
            </article>)}
          </div>
          {result.meta.totalPages > 1 && <nav aria-label="Review pages" className="public-review-directory-pagination">
            <button type="button" aria-label="Previous reviews page" onClick={() => changePage(page - 1)} disabled={page === 1}><span aria-hidden="true" className="public-review-page-arrow public-review-page-arrow--previous" /></button>
            <span aria-live="polite">Page {page} of {result.meta.totalPages}</span>
            <button type="button" aria-label="Next reviews page" onClick={() => changePage(page + 1)} disabled={page >= result.meta.totalPages}><span aria-hidden="true" className="public-review-page-arrow" /></button>
          </nav>}
        </>}
      </div>
      <section id="share-review" className="public-review-share" aria-labelledby="share-review-title">
        <div><p className="public-review-directory-eyebrow">Share your perspective</p><h2 id="share-review-title">Your work,<br />in your words.</h2><p>Tell us what changed in the way your team works. A specific moment is more useful than a general rating.</p></div>
        <div className="public-review-share-content">
          {_hasHydrated && authStatus === 'authenticated' ? submitState === 'success' ? <p role="status" className="public-review-share-success">Thanks for sharing. Your review was submitted and will appear after approval.</p> : <form onSubmit={submitReview} className="public-review-share-form">
            <p className="public-review-share-identity">Submitting as <strong>{user?.firstName} {user?.lastName}</strong></p>
            <label>What part of TaskForge are you reviewing?<select value={reviewType} onChange={(event) => setReviewType(event.target.value as typeof reviewType)}><option value="planning">Planning</option><option value="collaboration">Collaboration</option><option value="delivery">Delivery</option></select></label>
            <label>Short headline<input required minLength={8} maxLength={120} value={headline} onChange={(event) => setHeadline(event.target.value)} placeholder="What changed for your team?" /></label>
            <label>Your review<textarea required minLength={40} maxLength={2000} rows={5} value={quote} onChange={(event) => setQuote(event.target.value)} placeholder="Tell us about a specific experience." /></label>
            <label>Your role <span className="font-normal">(optional)</span><input maxLength={100} value={reviewerTitle} onChange={(event) => setReviewerTitle(event.target.value)} placeholder="e.g. Project lead" /></label>
            <label className="public-review-share-consent"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>I agree to publish my name, role, and review if this submission is approved.</span></label>
            {submitState === 'error' && <p role="alert" className="public-review-share-error">{submitError}</p>}
            <button type="submit" disabled={submitState === 'submitting'} className="public-review-directory-cta">{submitState === 'submitting' ? 'Submitting…' : 'Submit review'}</button>
          </form> : <div className="public-review-share-guest"><span className="public-review-share-guest-label">ONE REVIEW PER ACCOUNT</span><p>Have a story to share? Sign in to write it. We review submissions before they appear here.</p><div className="public-review-share-actions"><Link href={`/login?redirect=${encodeURIComponent('/reviews#share-review')}`} className="public-review-directory-cta">Sign in to write<span aria-hidden="true" className="public-arrow-icon" /></Link><Link href="/register" className="public-review-directory-empty-link">Create a workspace</Link></div></div>}
        </div>
      </section>
    </main>
  </div>;
}
