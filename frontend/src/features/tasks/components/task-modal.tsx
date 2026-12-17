'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCreateTask, useUpdateTask } from '@/features/tasks/hooks/useTasks';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useOptionalDashboardModals } from '@/components/layout/dashboard-modals-context';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { Select } from '@/components/ui/select';
import { TaskStatus, TaskPriority } from '@/types';
import type { Task } from '@/types';
import { formatTaskStatus, formatTaskPriority } from '@/lib/utils';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { integrationsApi } from '@/lib/api/integrations.api';
import { tasksApi } from '@/lib/api/tasks.api';
import { TaskAttachments } from './task-attachments';
import { TaskDescriptionEditor } from './task-description-editor';
import { toLocalISODateString } from '@/lib/utils/dates';
import { Paperclip, X } from 'lucide-react';
import Image from 'next/image';

/** Sentinel value for project dropdown — closes task modal and opens create-project flow */
export const TASK_MODAL_CREATE_PROJECT_VALUE = '__tf_create_project__';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: string;
  task?: Task;
  defaultStatus?: TaskStatus;
}

function SelectedAttachment({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <li className="group relative flex min-w-0 items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-2">
      {previewUrl ? (
        <Image src={previewUrl} alt={`Preview of ${file.name}`} width={52} height={52} unoptimized className="h-[52px] w-[52px] shrink-0 rounded-md object-cover" />
      ) : (
        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-md bg-white text-primary-700"><Paperclip className="h-5 w-5" /></span>
      )}
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-neutral-700" title={file.name}>{file.name}</span>
      <button type="button" onClick={onRemove} aria-label={`Remove ${file.name}`} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600"><X className="h-4 w-4" /></button>
    </li>
  );
}

function SettingToggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium text-neutral-700">
      <input type="checkbox" role="switch" aria-label={label} checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className="relative h-6 w-10 rounded-full bg-neutral-300 transition-colors duration-200 peer-checked:bg-primary-700 peer-focus-visible:ring-2 peer-focus-visible:ring-primary-500 peer-focus-visible:ring-offset-2 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform after:duration-200 peer-checked:after:translate-x-4" />
      {label}
    </label>
  );
}

function dateForOffset(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toLocalISODateString(date);
}

export function TaskModal({ isOpen, onClose, projectId, task, defaultStatus }: TaskModalProps) {
  const isEdit = !!task;
  const dashboardModals = useOptionalDashboardModals();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const { data: members } = useOrgMembers();
  const { data: projectsData } = useProjects();
  const { currentOrganizationId, hasValidOrgContext } = useOrgWorkspaceContext();
  const projects = projectsData?.data;

  const projectSelectOptions = useMemo(() => {
    const rows = projects?.map((p) => ({ value: p.id, label: p.name })) ?? [];
    if (isEdit || projectId) return rows;
    if (rows.length === 0 && dashboardModals) {
      return [{ value: TASK_MODAL_CREATE_PROJECT_VALUE, label: '+ Create project' }];
    }
    return rows;
  }, [projects, isEdit, projectId, dashboardModals]);

  function handleProjectChange(value: string) {
    if (value === TASK_MODAL_CREATE_PROJECT_VALUE) {
      onClose();
      queueMicrotask(() => dashboardModals?.openProjectModal());
      return;
    }
    setSelectedProjectId(value);
  }

  const [selectedProjectId, setSelectedProjectId] = useState(projectId || task?.projectId || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubIssueUrl, setGithubIssueUrl] = useState('');
  const [githubRepository, setGithubRepository] = useState('');
  const [linkGithubIssue, setLinkGithubIssue] = useState(false);
  const { data: githubStatus } = useQuery({
    queryKey: ['integrations', 'github', currentOrganizationId],
    queryFn: () => integrationsApi.githubStatus().then((response) => response.data.data!),
    enabled: isOpen && hasValidOrgContext,
    retry: false,
  });
  const { data: githubRepositories, isError: repositoriesError } = useQuery({
    queryKey: ['integrations', 'github', 'repositories', currentOrganizationId],
    queryFn: () => integrationsApi.githubRepositories().then((response) => response.data.data!),
    enabled: isOpen && linkGithubIssue && hasValidOrgContext && !!githubStatus?.connected,
    retry: false,
  });
  const { data: githubIssues, isLoading: issuesLoading, isError: issuesError } = useQuery({
    queryKey: ['integrations', 'github', 'issues', currentOrganizationId, githubRepository],
    queryFn: () => {
      const [owner, repo] = githubRepository.split('/');
      return integrationsApi.githubIssues(owner, repo).then((response) => response.data.data!);
    },
    enabled: isOpen && linkGithubIssue && !!githubStatus?.connected && !!githubRepository,
    retry: false,
  });
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);
  // Keep the created ID when an upload fails so retry never creates a duplicate task.
  const [createdTaskId, setCreatedTaskId] = useState<string | null>(null);
  const [createMore, setCreateMore] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedProjectId(projectId || task?.projectId || '');
      setTitle(task?.title || '');
      setDescription(task?.description || '');
      setGithubIssueUrl(task?.githubIssueUrl || '');
      setLinkGithubIssue(!!task?.githubIssueUrl);
      setGithubRepository('');
      setStatus(task?.status || defaultStatus || TaskStatus.TODO);
      setPriority(task?.priority || TaskPriority.MEDIUM);
      setAssignedTo(task?.assignedTo || '');
      setDueDate(task?.dueDate || '');
      setFiles([]);
      setFileError('');
      setSubmitError('');
      setCreatedTaskId(null);
    }
  }, [isOpen, task, projectId, defaultStatus]);

  function addFiles(selected: FileList | null) {
    if (!selected) return;
    const next = Array.from(selected);
    if (files.length + next.length > 20 || next.some((file) => !['image/png', 'image/jpeg', 'application/pdf', 'text/plain'].includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024)) {
      setFileError('Choose up to 20 PNG, JPEG, PDF, or text files, each under 5 MB.');
      return;
    }
    setFileError('');
    setFiles((current) => [...current, ...next]);
  }

  function quickDate(offset: number) {
    setDueDate(dateForOffset(offset));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || (!isEdit && !selectedProjectId)) return;
    setSubmitError('');
    setSaving(true);
    let targetId = task?.id ?? createdTaskId;
    try {
      if (isEdit) {
        await updateTask.mutateAsync({
          id: task!.id,
          payload: {
            title: trimmedTitle,
            description: description.trim() || undefined,
            githubIssueUrl: linkGithubIssue ? githubIssueUrl.trim() || null : null,
            status,
            priority,
            assignedTo: assignedTo ? assignedTo : null,
            dueDate: dueDate || undefined,
          },
        });
      } else if (!targetId) {
        const response = await createTask.mutateAsync({
          projectId: selectedProjectId,
          payload: {
            title: trimmedTitle,
            description: description.trim() || undefined,
            githubIssueUrl: linkGithubIssue ? githubIssueUrl.trim() || undefined : undefined,
            status,
            priority,
            assignedTo: assignedTo || undefined,
            dueDate: dueDate || undefined,
          },
        });
        targetId = response.data.data!.id;
        setCreatedTaskId(targetId);
      }
      for (const file of files) {
        await tasksApi.uploadAttachment(targetId!, file);
        setFiles((current) => current.filter((item) => item !== file));
      }
      if (!isEdit && createMore) {
        setTitle('');
        setDescription('');
        setGithubIssueUrl('');
        setLinkGithubIssue(false);
        setDueDate('');
        setFiles([]);
        setCreatedTaskId(null);
      } else {
        onClose();
      }
    } catch (error) {
      setSubmitError(targetId && !isEdit ? 'Task saved, but some files could not be uploaded. Retry to upload the remaining files.' : error instanceof Error ? error.message : 'Could not save the task. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const canSubmit = !!title.trim() && (isEdit || !!selectedProjectId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'Create new task'}
      description={isEdit ? 'Update the work and its details.' : 'Give the work a clear owner, context, and next step.'}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          {!isEdit ? <SettingToggle checked={createMore} onChange={setCreateMore} label="Create another" /> : <span />}
          <div className="flex items-center gap-2"><Button variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
          <Button
            type="submit"
            form="task-form"
            loading={saving}
            disabled={!canSubmit || saving}
          >
            {createdTaskId ? 'Retry file upload' : isEdit ? 'Save changes' : 'Create task'}
          </Button>
          </div>
        </div>
      }
    >
      {submitError && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{submitError}</p>}

      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="task-title"
          label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          maxLength={200}
          required
          autoFocus
        />

        <TaskDescriptionEditor value={description} onChange={setDescription} />

        <div className="grid gap-4 sm:grid-cols-2">
          {!isEdit ? <Select id="task-project" label="Project" value={selectedProjectId} onChange={handleProjectChange} placeholder={projectSelectOptions.length === 0 ? 'No projects yet' : 'Select a project'} options={projectSelectOptions} /> : <div />}
          <Select id="task-status" label="Status" value={status} onChange={(v) => setStatus(v as TaskStatus)} options={Object.values(TaskStatus).map((s) => ({ value: s, label: formatTaskStatus(s) }))} />
          <Select id="task-priority" label="Priority" value={priority} onChange={(v) => setPriority(v as TaskPriority)} options={Object.values(TaskPriority).map((p) => ({ value: p, label: formatTaskPriority(p) }))} />
          <Select id="task-assignee" label="Assignee" value={assignedTo} onChange={setAssignedTo} placeholder="Unassigned" options={[{ value: '', label: 'Unassigned' }, ...(members?.map((m) => ({ value: m.userId, label: m.user ? `${m.user.firstName} ${m.user.lastName}` : m.userId })) ?? [])]} />
        </div>

        <div>
          <label htmlFor="task-due" className="mb-1.5 block text-sm font-medium text-neutral-700">Due date</label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2.5">
            <div className="min-w-0 [&_button]:h-10"><DatePicker id="task-due" value={dueDate} onChange={setDueDate} placeholder="Choose a date" /></div>
            <div className="flex min-w-0 items-center gap-1 overflow-x-auto" aria-label="Quick due dates">{[['Today', 0], ['Tomorrow', 1], ['Next week', 7]].map(([label, offset]) => <button key={label} type="button" onClick={() => quickDate(Number(offset))} aria-pressed={dueDate === dateForOffset(Number(offset))} className={`h-10 shrink-0 rounded-md border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${dueDate === dateForOffset(Number(offset)) ? 'border-primary-300 bg-primary-50 text-primary-800' : 'border-neutral-200 bg-white text-neutral-600 hover:border-primary-400 hover:bg-primary-50 hover:text-primary-700'}`}>{label}</button>)}</div>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 p-3.5">
          <div className="flex items-center justify-between gap-3"><div><h3 className="text-sm font-semibold text-neutral-900">Attachments</h3><p className="mt-0.5 text-xs text-neutral-500">PNG, JPEG, PDF, or text · 5 MB each</p></div>{!isEdit && <><input ref={fileInput} type="file" multiple accept="image/png,image/jpeg,application/pdf,text/plain" className="sr-only" onChange={(event) => { addFiles(event.target.files); event.target.value = ''; }} aria-label="Choose task attachments" /><button type="button" onClick={() => fileInput.current?.click()} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-200 px-3 text-sm font-medium text-primary-700 hover:bg-primary-50"><Paperclip className="h-4 w-4" /> Add files</button></>}</div>
          {isEdit && <div className="mt-4"><TaskAttachments taskId={task!.id} /></div>}
          {!isEdit && files.length > 0 && <ul className="mt-3 grid gap-2 sm:grid-cols-2">{files.map((file, index) => <SelectedAttachment key={`${file.name}-${file.lastModified}-${index}`} file={file} onRemove={() => setFiles((current) => current.filter((_, item) => item !== index))} />)}</ul>}
          {fileError && <p role="alert" className="mt-2 text-xs text-red-700">{fileError}</p>}
        </div>

        <div className="rounded-xl border border-neutral-200 px-3.5 py-2">
          <SettingToggle checked={linkGithubIssue} onChange={setLinkGithubIssue} label="Link GitHub issue" />
          {linkGithubIssue && <div className="mt-3 space-y-3 border-t border-neutral-100 pt-3">

        {githubStatus?.connected && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              id="task-github-repository"
              label="GitHub repository"
              value={githubRepository}
              onChange={(value) => { setGithubRepository(value); setGithubIssueUrl(''); }}
              placeholder="Choose a repository"
              options={(githubRepositories ?? []).map((repository) => ({ value: repository.fullName, label: repository.fullName }))}
            />
            <Select
              id="task-github-picker"
              label="Issue"
              value={githubIssues?.find((issue) => issue.url === githubIssueUrl)?.url ?? ''}
              onChange={setGithubIssueUrl}
              disabled={!githubRepository || issuesLoading || issuesError}
              placeholder={issuesLoading ? 'Loading issues…' : 'Choose an issue'}
              options={(githubIssues ?? []).map((issue) => ({ value: issue.url, label: `#${issue.number} ${issue.title}` }))}
            />
            {repositoriesError && <p className="text-xs text-red-700 sm:col-span-2">Repositories could not be loaded. Reconnect GitHub in settings.</p>}
            {issuesError && <p className="text-xs text-red-700 sm:col-span-2">Issues could not be loaded for this repository.</p>}
          </div>
        )}
        <Input
          id="task-github-issue"
          label={githubStatus?.connected ? 'Or paste an issue URL' : 'Public GitHub issue URL (optional)'}
          type="url"
          value={githubIssueUrl}
          onChange={(e) => setGithubIssueUrl(e.target.value)}
          placeholder="https://github.com/owner/repo/issues/123"
          pattern="https://github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+/issues/[1-9][0-9]*/?"
        />

          </div>}
        </div>
      </form>
    </Modal>
  );
}
