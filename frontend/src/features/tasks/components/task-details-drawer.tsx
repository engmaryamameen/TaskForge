'use client';

import { useEffect, useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { tasksApi, type UpdateTaskPayload } from '@/lib/api/tasks.api';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';
import { useProjects } from '@/features/projects/hooks/useProjects';
import type { Task, Project } from '@/types';
import { TaskStatus } from '@/types';
import { getTaskDueLabel } from '@/features/tasks/lib/due-date-label';
import { formatTaskPriority, formatTaskStatus } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { TaskAttachments } from './task-attachments';
import { TaskDescription } from './task-description-editor';
import { useUpdateTask } from '@/features/tasks/hooks/useTasks';
import { Select } from '@/components/ui/select';
import { TaskPriority } from '@/types';
import { assigneeSelectOptions } from '@/features/tasks/lib/assignee-select-options';
import {
  IconX,
  IconEdit,
  IconCalendar,
  IconFolder,
  IconUserCircle,
} from '@/components/icons';

const DRAWER_MS = 320;

interface TaskDetailsDrawerProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
}

function DetailRow({
  icon,
  iconClass,
  label,
  children,
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-xl border border-neutral-100 bg-white p-3.5 shadow-xs ring-1 ring-neutral-100/80">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
      >
        {icon}
      </div>
      <div className="min-w-0 flex-1 pt-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
          {label}
        </p>
        <div className="mt-1">{children}</div>
      </div>
    </div>
  );
}

export function TaskDetailsDrawer({
  task,
  isOpen,
  onClose,
}: TaskDetailsDrawerProps) {
  const { data: members } = useOrgMembers();
  const updateTask = useUpdateTask();
  const { data: projectsData } = useProjects();
  const { currentOrganizationId, hasValidOrgContext } = useOrgWorkspaceContext();
  const projects = projectsData?.data;

  const { data: githubIssue, isLoading: githubIssueLoading } = useQuery({
    queryKey: ['github-issue', currentOrganizationId, task?.id, task?.githubIssueUrl],
    queryFn: () => tasksApi.getGithubIssue(task!.id).then((response) => response.data.data!),
    enabled: isOpen && hasValidOrgContext && !!task?.githubIssueUrl,
    staleTime: 60_000,
    retry: false,
  });

  /** Keeps content mounted while exit animation runs after parent clears `task`. */
  const [panelTask, setPanelTask] = useState<Task | null>(null);
  const [visible, setVisible] = useState(false);
  const [animating, setAnimating] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [previewDescription, setPreviewDescription] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (isOpen && task) {
      setPanelTask(task);
      setTitleDraft(task.title);
      setDescriptionDraft(task.description ?? '');
      setVisible(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimating(true));
      });
      document.body.style.overflow = 'hidden';
      return undefined;
    }
    if (!visible) return undefined;
    setAnimating(false);
    const timer = window.setTimeout(() => {
      setVisible(false);
      setPanelTask(null);
      document.body.style.overflow = '';
    }, DRAWER_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, task, visible]);

  function saveField(payload: UpdateTaskPayload) {
    if (!panelTask || updateTask.isPending) return;
    const previous = panelTask;
    setPanelTask({ ...panelTask, ...payload });
    setSaveError('');
    updateTask.mutate({ id: panelTask.id, payload }, { onError: () => { setPanelTask(previous); setSaveError('Could not save this change. Please try again.'); } });
  }

  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (!visible) return;
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [visible, handleEsc]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  if (!visible || !panelTask) return null;

  const project = projects?.find((p: Project) => p.id === panelTask.projectId);
  const dueLabel = getTaskDueLabel(panelTask.dueDate, panelTask.status);
  const isDueUrgent =
    dueLabel === 'Overdue' ||
    dueLabel === 'Due today' ||
    dueLabel === 'Due tomorrow';

  const backdropClass = animating ? 'opacity-100' : 'opacity-0';
  const panelClass = animating ? 'scale-100 opacity-100' : 'scale-[.97] opacity-0';

  const statusVariant =
    panelTask.status === TaskStatus.TODO
      ? 'todo'
      : panelTask.status === TaskStatus.IN_PROGRESS
        ? 'in-progress'
        : 'done';

  const priorityVariant =
    panelTask.priority === 'urgent'
      ? 'urgent'
      : panelTask.priority === 'high'
        ? 'high'
        : panelTask.priority === 'medium'
          ? 'medium'
          : 'low';

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-6">
      <button
        type="button"
        className={`absolute inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ease-out ${backdropClass}`}
        style={{ transitionDuration: `${DRAWER_MS}ms` }}
        aria-label="Close panel"
        onClick={onClose}
      />
      <aside
        className={`relative flex max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-[0_24px_80px_rgba(15,23,42,0.26)] transition-[transform,opacity] ease-[cubic-bezier(0.16,1,0.3,1)] ${panelClass}`}
        style={{ transitionDuration: `${DRAWER_MS}ms` }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-details-title"
      >
        {/* Header */}
        <header className="relative border-b border-neutral-100 bg-linear-to-br from-white via-white to-primary-50/35 px-6 pb-5 pt-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-600/90">
                Task details
              </p>
              <h2 id="task-details-title" className="sr-only">{panelTask.title}</h2>
              <input aria-label="Task title" value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} onBlur={() => { const title = titleDraft.trim(); if (title && title !== panelTask.title) saveField({ title }); else setTitleDraft(panelTask.title); }} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }} className="mt-2 w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-xl font-bold leading-snug text-neutral-900 transition-colors hover:border-neutral-200 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100" />
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge variant={statusVariant}>{formatTaskStatus(panelTask.status)}</Badge>
                <Badge variant={priorityVariant}>
                  {formatTaskPriority(panelTask.priority)} priority
                </Badge>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-transparent text-neutral-400 transition-colors hover:border-neutral-200 hover:bg-white hover:text-neutral-800"
              aria-label="Close"
            >
              <IconX className="h-5 w-5" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="space-y-8">
            {saveError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{saveError}</p>}
            {/* Description */}
            <section>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                Description
              </h3>
              <button type="button" onClick={() => setPreviewDescription(!previewDescription)} className="mt-2 cursor-pointer text-xs font-semibold text-primary-700 hover:text-primary-800">{previewDescription ? 'Edit' : 'Preview'}</button>
              {previewDescription ? <div className="mt-2 min-h-28 rounded-xl bg-neutral-50 px-4 py-3">{descriptionDraft ? <TaskDescription>{descriptionDraft}</TaskDescription> : <p className="text-sm text-neutral-500">No description added yet.</p>}</div> : <textarea aria-label="Description" value={descriptionDraft} onChange={(event) => setDescriptionDraft(event.target.value)} onBlur={() => { const description = descriptionDraft.trim(); if (description !== (panelTask.description ?? '')) saveField({ description }); }} rows={5} maxLength={5000} placeholder="Add context, decisions, or notes…" className="mt-2 w-full resize-y rounded-xl border border-neutral-200 px-4 py-3 text-sm leading-6 text-neutral-700 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100" />}
            </section>

            {panelTask.githubIssueUrl && /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/[1-9][0-9]*\/?$/.test(panelTask.githubIssueUrl) && (
              <section>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">Linked issue</h3>
                <a href={panelTask.githubIssueUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 max-w-full items-center rounded-xl border border-neutral-200 bg-white px-4 text-sm font-semibold text-primary-700 underline-offset-4 hover:underline focus-visible:underline">
                  <span className="truncate">Open GitHub issue</span><span className="ml-2" aria-hidden="true">↗</span>
                </a>
                {githubIssueLoading && <p className="mt-2 text-xs text-neutral-500">Checking issue status…</p>}
                {githubIssue?.available && (
                  <p className="mt-2 text-sm text-neutral-600">
                    <span className="font-semibold text-neutral-800">#{githubIssue.number} · {githubIssue.state}</span>
                    <span className="block truncate">{githubIssue.title}</span>
                  </p>
                )}
                {githubIssue && !githubIssue.available && <p className="mt-2 text-xs text-neutral-500">Status unavailable. The issue may be private.</p>}
              </section>
            )}

            <TaskAttachments taskId={panelTask.id} />

            {/* Metadata */}
            <section>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-400">
                Details
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <DetailRow icon={<IconEdit className="h-5 w-5" />} iconClass="bg-primary-50 text-primary-700" label="Status"><Select value={panelTask.status} onChange={(value) => saveField({ status: value as TaskStatus })} options={Object.values(TaskStatus).map((value) => ({ value, label: formatTaskStatus(value) }))} size="sm" /></DetailRow>
                <DetailRow icon={<IconEdit className="h-5 w-5" />} iconClass="bg-amber-50 text-amber-800" label="Priority"><Select value={panelTask.priority} onChange={(value) => saveField({ priority: value as TaskPriority })} options={Object.values(TaskPriority).map((value) => ({ value, label: formatTaskPriority(value) }))} size="sm" /></DetailRow>
                {project && (
                  <DetailRow
                    icon={<IconFolder className="h-5 w-5" />}
                    iconClass="bg-primary-50 text-primary-700 ring-1 ring-primary-100/80"
                    label="Project"
                  >
                    <p className="truncate text-sm font-semibold text-neutral-900">{project.name}</p>
                  </DetailRow>
                )}

                <DetailRow
                  icon={<IconCalendar className="h-5 w-5" />}
                  iconClass={
                    dueLabel === 'Overdue'
                      ? 'bg-danger-50 text-danger-600 ring-1 ring-danger-100/80'
                      : isDueUrgent
                        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-100/80'
                        : 'bg-neutral-100 text-neutral-600 ring-1 ring-neutral-200/60'
                  }
                  label="Due date"
                >
                  <input type="date" aria-label="Due date" value={panelTask.dueDate?.slice(0, 10) ?? ''} onChange={(event) => saveField({ dueDate: event.target.value })} className="min-h-9 w-full rounded-md border border-neutral-200 px-2 text-sm text-neutral-900 focus:outline-primary-600" />
                </DetailRow>

                <DetailRow
                  icon={<IconUserCircle className="h-5 w-5" />}
                  iconClass="bg-violet-50 text-violet-700 ring-1 ring-violet-100/80"
                  label="Assignee"
                >
                  <Select value={panelTask.assignedTo ?? ''} onChange={(value) => saveField({ assignedTo: value || null })} options={assigneeSelectOptions(members)} placeholder="Unassigned" size="sm" />
                </DetailRow>
              </div>
            </section>
          </div>
        </div>

      </aside>
    </div>
  );
}
