'use client';

import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { IconPlus, IconUserPlus } from '@/components/icons';
import { ReviewDialog } from './review-dialog';

const SUBTITLE = 'Pick up where your team left off.';

interface DashboardHeaderProps {
  actionsDisabled?: boolean;
  onNewProject: () => void;
  onNewTask: () => void;
  onInvite: () => void;
}

export function DashboardHeader({ actionsDisabled, onNewProject, onNewTask, onInvite }: DashboardHeaderProps) {
  const [reviewOpen, setReviewOpen] = useState(false);

  useEffect(() => {
    const syncReviewLink = () => {
      setReviewOpen(window.location.hash === '#share-review');
    };
    syncReviewLink();
    window.addEventListener('hashchange', syncReviewLink);
    return () => window.removeEventListener('hashchange', syncReviewLink);
  }, []);

  const closeReview = () => {
    setReviewOpen(false);
    if (window.location.hash === '#share-review') {
      window.history.replaceState(null, '', '/dashboard');
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    }
  };

  return (
    <>
    <header className="px-1 pb-2 pt-1 sm:pb-3">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">Your workspace</h1>
          <p className="mt-1 text-sm leading-relaxed text-neutral-500">{SUBTITLE}</p>
          <button type="button" onClick={() => setReviewOpen(true)} className="mt-2 inline-flex min-h-8 cursor-pointer items-center text-sm font-medium text-primary-700 underline-offset-4 transition-colors hover:text-primary-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600">Share your experience <span aria-hidden="true" className="ml-1">↗</span></button>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            size="md"
            leftIcon={<IconPlus className="h-4 w-4" />}
            disabled={actionsDisabled}
            onClick={onNewProject}
          >
            New project
          </Button>
          <Button
            type="button"
            size="md"
            leftIcon={<IconPlus className="h-4 w-4" />}
            disabled={actionsDisabled}
            onClick={onNewTask}
          >
            New task
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="md"
            leftIcon={<IconUserPlus className="h-4 w-4" />}
            disabled={actionsDisabled}
            onClick={onInvite}
          >
            Invite
          </Button>
        </div>
      </div>
    </header>
    <ReviewDialog isOpen={reviewOpen} onClose={closeReview} />
    </>
  );
}
