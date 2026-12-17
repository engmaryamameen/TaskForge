'use client';

import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCreateTask, useUpdateTask } from '@/features/tasks/hooks/useTasks';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useOptionalDashboardModals } from '@/components/layout/dashboard-modals-context';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { Select } from '@/components/ui/select';
import { TaskStatus, TaskPriority } from '@/types';
import type { Task } from '@/types';
import { formatTaskStatus, formatTaskPriority } from '@/lib/utils';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { integrationsApi } from '@/lib/api/integrations.api';

/** Sentinel value for project dropdown — closes task modal and opens create-project flow */
export const TASK_MODAL_CREATE_PROJECT_VALUE = '__tf_create_project__';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId?: string;
  task?: Task;
  defaultStatus?: TaskStatus;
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
  const { data: githubStatus } = useQuery({
    queryKey: ['integrations', 'github', currentOrganizationId],
    queryFn: () => integrationsApi.githubStatus().then((response) => response.data.data!),
    enabled: isOpen && hasValidOrgContext,
    retry: false,
  });
  const { data: githubRepositories, isError: repositoriesError } = useQuery({
    queryKey: ['integrations', 'github', 'repositories', currentOrganizationId],
    queryFn: () => integrationsApi.githubRepositories().then((response) => response.data.data!),
    enabled: isOpen && hasValidOrgContext && !!githubStatus?.connected,
    retry: false,
  });
  const { data: githubIssues, isLoading: issuesLoading, isError: issuesError } = useQuery({
    queryKey: ['integrations', 'github', 'issues', currentOrganizationId, githubRepository],
    queryFn: () => {
      const [owner, repo] = githubRepository.split('/');
      return integrationsApi.githubIssues(owner, repo).then((response) => response.data.data!);
    },
    enabled: isOpen && !!githubStatus?.connected && !!githubRepository,
    retry: false,
  });
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.MEDIUM);
  const [assignedTo, setAssignedTo] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedProjectId(projectId || task?.projectId || '');
      setTitle(task?.title || '');
      setDescription(task?.description || '');
      setGithubIssueUrl(task?.githubIssueUrl || '');
      setGithubRepository('');
      setStatus(task?.status || defaultStatus || TaskStatus.TODO);
      setPriority(task?.priority || TaskPriority.MEDIUM);
      setAssignedTo(task?.assignedTo || '');
      setDueDate(task?.dueDate || '');
    }
  }, [isOpen, task, projectId, defaultStatus]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (isEdit) {
      updateTask.mutate(
        {
          id: task!.id,
          payload: {
            title: trimmedTitle,
            description: description.trim() || undefined,
            githubIssueUrl: githubIssueUrl.trim() || null,
            status,
            priority,
            assignedTo: assignedTo ? assignedTo : null,
            dueDate: dueDate || undefined,
          },
        },
        { onSuccess: () => onClose() },
      );
    } else {
      if (!selectedProjectId) return;
      createTask.mutate(
        {
          projectId: selectedProjectId,
          payload: {
            title: trimmedTitle,
            description: description.trim() || undefined,
            githubIssueUrl: githubIssueUrl.trim() || undefined,
            status,
            priority,
            assignedTo: assignedTo || undefined,
            dueDate: dueDate || undefined,
          },
        },
        { onSuccess: () => onClose() },
      );
    }
  }

  const isPending = createTask.isPending || updateTask.isPending;
  const error = createTask.error || updateTask.error;
  const canSubmit = title.trim() && (isEdit || selectedProjectId);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? 'Edit task' : 'Create new task'}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            type="submit"
            form="task-form"
            loading={isPending}
            disabled={!canSubmit}
          >
            {isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-100 p-3 text-sm text-red-700">
          Failed to {isEdit ? 'update' : 'create'} task. Please try again.
        </div>
      )}

      <form id="task-form" onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="task-title"
          label="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to get done?"
          autoFocus
        />

        <Textarea
          id="task-desc"
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="Add the context your team needs to move this forward."
        />

        {!isEdit && !projectId && (
          <Select
            id="task-project"
            label="Project"
            value={selectedProjectId}
            onChange={handleProjectChange}
            placeholder={projectSelectOptions.length === 0 ? 'No projects yet' : 'Select a project'}
            options={projectSelectOptions}
          />
        )}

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

        <div className="grid grid-cols-2 gap-4">
          <Select
            id="task-status"
            label="Status"
            value={status}
            onChange={(v) => setStatus(v as TaskStatus)}
            options={Object.values(TaskStatus).map((s) => ({
              value: s,
              label: formatTaskStatus(s),
            }))}
          />

          <Select
            id="task-priority"
            label="Priority"
            value={priority}
            onChange={(v) => setPriority(v as TaskPriority)}
            options={Object.values(TaskPriority).map((p) => ({
              value: p,
              label: formatTaskPriority(p),
            }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select
            id="task-assignee"
            label="Assignee"
            value={assignedTo}
            onChange={setAssignedTo}
            placeholder="Unassigned"
            options={[
              { value: '', label: 'Unassigned' },
              ...(members?.map((m) => ({
                value: m.userId,
                label: m.user ? `${m.user.firstName} ${m.user.lastName}` : m.userId,
              })) ?? []),
            ]}
          />

          <DatePicker
            id="task-due"
            label="Due Date"
            value={dueDate}
            onChange={setDueDate}
            placeholder="mm/dd/yyyy"
          />
        </div>
      </form>
    </Modal>
  );
}
