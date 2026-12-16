'use client';

import { Button } from '@/components/ui/button';
import { IconPlus, IconUserPlus } from '@/components/icons';

const SUBTITLE =
  'Your projects, tasks, and recent activity.';

interface DashboardHeaderProps {
  actionsDisabled?: boolean;
  onNewProject: () => void;
  onNewTask: () => void;
  onInvite: () => void;
}

export function DashboardHeader({ actionsDisabled, onNewProject, onNewTask, onInvite }: DashboardHeaderProps) {
  return (
    <header className="px-0 py-2 sm:py-3">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-primary-700">Workspace overview</p>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-neutral-900 sm:text-4xl">A clear view of the work.</h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">{SUBTITLE}</p>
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
  );
}
