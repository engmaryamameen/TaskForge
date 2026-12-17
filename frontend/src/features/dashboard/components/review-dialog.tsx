'use client';

import { useState, type FormEvent } from 'react';
import { apiClient } from '@/lib/api/client';
import { Modal } from '@/components/ui/modal';
import { useAuthStore } from '@/store/auth.store';

type ReviewType = 'planning' | 'collaboration' | 'delivery';

interface ReviewDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const fieldClass = 'mt-2 min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 outline-none transition-colors focus:border-primary-500 focus:ring-2 focus:ring-primary-100';

export function ReviewDialog({ isOpen, onClose }: ReviewDialogProps) {
  const user = useAuthStore((state) => state.user);
  const [reviewType, setReviewType] = useState<ReviewType>('planning');
  const [headline, setHeadline] = useState('');
  const [quote, setQuote] = useState('');
  const [reviewerTitle, setReviewerTitle] = useState('');
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!consent || status === 'submitting') return;
    setStatus('submitting');
    setErrorMessage('');
    try {
      await apiClient.post('/showcase/reviews', {
        reviewType,
        headline: headline.trim(),
        quote: quote.trim(),
        reviewerTitle: reviewerTitle.trim() || undefined,
        consentToPublish: true,
      });
      setStatus('success');
    } catch (error: unknown) {
      const response = error as { response?: { data?: { message?: string | string[] } } };
      const message = response.response?.data?.message;
      setErrorMessage(Array.isArray(message) ? message.join(', ') : message || 'Your review could not be submitted. Please try again.');
      setStatus('error');
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Share your experience"
      description="Tell us about a specific moment working with TaskForge."
      size="md"
      footer={status === 'success' ? (
        <button type="button" onClick={onClose} className="min-h-11 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white hover:bg-primary-800">Done</button>
      ) : (
        <button type="submit" form="dashboard-review-form" disabled={status === 'submitting'} className="min-h-11 rounded-xl bg-primary-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-primary-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-wait disabled:opacity-60">
          {status === 'submitting' ? 'Submitting…' : 'Submit review'}
        </button>
      )}
    >
      {status === 'success' ? (
        <div role="status" className="rounded-xl bg-primary-50 px-5 py-6 text-sm leading-6 text-primary-900">
          Thank you for sharing. Your review is awaiting approval before it appears publicly.
        </div>
      ) : (
        <form id="dashboard-review-form" onSubmit={submit} className="space-y-5">
          <p className="text-sm text-neutral-600">Submitting as <strong className="font-semibold text-neutral-900">{user?.firstName} {user?.lastName}</strong></p>
          <fieldset>
            <legend className="text-sm font-medium text-neutral-800">What are you reviewing?</legend>
            <div className="mt-2 grid grid-cols-3 gap-2" aria-label="Review category">
              {(['planning', 'collaboration', 'delivery'] as const).map((type) => (
                <label key={type} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-xl border px-2 text-center text-sm font-medium capitalize transition-[background-color,border-color,color,box-shadow] duration-200 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-600 ${reviewType === type ? 'border-primary-500 bg-primary-50 text-primary-800 shadow-[inset_0_0_0_1px_rgba(13,148,136,.2)]' : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-300 hover:bg-primary-50/40 hover:text-primary-800'}`}>
                  <input type="radio" name="reviewType" value={type} checked={reviewType === type} onChange={() => setReviewType(type)} className="sr-only" />
                  {type}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm font-medium text-neutral-800">
            Headline
            <input className={fieldClass} required minLength={8} maxLength={120} value={headline} onChange={(event) => setHeadline(event.target.value)} placeholder="What changed for your team?" />
          </label>
          <label className="block text-sm font-medium text-neutral-800">
            Your experience
            <textarea className={`${fieldClass} min-h-32 resize-y`} required minLength={40} maxLength={2000} value={quote} onChange={(event) => setQuote(event.target.value)} placeholder="Describe a specific experience with your team." />
          </label>
          <label className="block text-sm font-medium text-neutral-800">
            Your role <span className="font-normal text-neutral-500">(optional)</span>
            <input className={fieldClass} maxLength={100} value={reviewerTitle} onChange={(event) => setReviewerTitle(event.target.value)} placeholder="For example, project lead" />
          </label>
          <label className="flex items-start gap-3 text-sm leading-5 text-neutral-700">
            <input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 h-4 w-4 accent-primary-600" />
            <span>I agree to publish my name, role, and review if this submission is approved.</span>
          </label>
          {status === 'error' && <p role="alert" className="text-sm text-red-700">{errorMessage}</p>}
        </form>
      )}
    </Modal>
  );
}
