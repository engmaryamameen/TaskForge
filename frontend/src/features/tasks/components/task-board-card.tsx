'use client';

import { useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '@/types';
import { TaskPriority, TaskStatus } from '@/types';
import { formatTaskPriority, formatTaskStatus } from '@/lib/utils';
import { getTaskDueLabel } from '@/features/tasks/lib/due-date-label';
import { assigneeSelectOptions } from '@/features/tasks/lib/assignee-select-options';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';
import { useUpdateTask } from '@/features/tasks/hooks/useTasks';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { BoardGripIcon } from '@/shared/assets/board-icons';
import { useToast } from '@/components/toast/toast-provider';

interface TaskBoardCardProps {
  task: Task;
  onOpenDetails: (task: Task) => void;
  onEdit: (task: Task) => void;
}

const PRIORITY_CONFIG: Record<TaskPriority, { variant: 'urgent' | 'high' | 'medium' | 'low' }> = {
  [TaskPriority.URGENT]: { variant: 'urgent' },
  [TaskPriority.HIGH]: { variant: 'high' },
  [TaskPriority.MEDIUM]: { variant: 'medium' },
  [TaskPriority.LOW]: { variant: 'low' },
};

export function TaskBoardCard({ task, onOpenDetails, onEdit }: TaskBoardCardProps) {
  const updateTask = useUpdateTask();
  const toast = useToast();
  const { data: members } = useOrgMembers();
  const assigneeOptions = useMemo(() => assigneeSelectOptions(members), [members]);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.45 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  const priorityConfig = PRIORITY_CONFIG[task.priority];
  const dueLabel = getTaskDueLabel(task.dueDate, task.status);
  const dueUrgent =
    task.dueDate &&
    task.status !== TaskStatus.DONE &&
    (dueLabel === 'Overdue' || dueLabel === 'Due today');

  function handleAssigneeChange(userId: string) {
    const next = userId === '' ? null : userId;
    const current = task.assignedTo ?? null;
    if (next === current) return;
    updateTask.mutate({ id: task.id, payload: { assignedTo: next } });
  }

  function handleStatusChange(status: string) {
    if (status === task.status) return;
    updateTask.mutate({ id: task.id, payload: { status: status as TaskStatus } }, {
      onError: () => toast.error({ title: 'Could not move task', description: 'Check your connection and try again.' }),
    });
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group overflow-hidden rounded-xl border bg-white transition-[border-color,box-shadow] select-none ${
        isDragging
          ? 'border-primary-300 shadow-medium ring-2 ring-primary-100'
          : 'border-neutral-200/90 shadow-xs hover:border-neutral-300 hover:shadow-soft'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-start gap-1 px-3 pt-3">
          <button
            type="button"
            className="min-h-11 min-w-0 flex-1 cursor-pointer rounded-md text-left focus-visible:outline-2 focus-visible:outline-primary-600"
            onClick={() => onOpenDetails(task)}
          >
            <p className="text-sm font-semibold leading-snug text-neutral-900 transition-colors group-hover:text-primary-800">{task.title}</p>
          </button>
          <button
            type="button"
            className="flex h-11 w-8 shrink-0 cursor-grab touch-none items-start justify-center rounded-md pt-1.5 text-neutral-400 transition-colors hover:bg-neutral-50 hover:text-neutral-700 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-primary-600"
            aria-label={`Drag ${task.title} to another column`}
            {...attributes}
            {...listeners}
          >
            <BoardGripIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
          <Badge variant={priorityConfig.variant} className="text-[10px]">
            {formatTaskPriority(task.priority)}
          </Badge>
          {dueLabel && <span className={`text-[11px] font-medium ${dueUrgent ? 'text-danger-600' : 'text-neutral-500'}`}>{dueLabel}</span>}
        </div>

          <div
            className="grid grid-cols-2 gap-2 border-t border-neutral-100 px-3 pb-3 pt-2 md:block"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="md:hidden">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">Move to</p>
              <Select
                id={`board-${task.id}-status`}
                value={task.status}
                onChange={handleStatusChange}
                options={Object.values(TaskStatus).map((status) => ({ value: status, label: formatTaskStatus(status) }))}
                size="sm"
                triggerClassName="w-full min-h-11 cursor-pointer border-neutral-200 bg-neutral-50 text-left text-xs font-semibold text-neutral-800"
              />
            </div>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-neutral-400">
                Assignee
              </p>
              <Select
                id={`board-${task.id}-assignee`}
                value={task.assignedTo ?? ''}
                onChange={handleAssigneeChange}
                options={assigneeOptions}
                size="sm"
                placeholder="Unassigned"
                triggerClassName="cursor-pointer w-full max-w-full border-neutral-200 bg-neutral-50/90 text-left text-[11px] font-semibold normal-case tracking-normal text-neutral-800"
              />
            </div>
          </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onEdit(task);
        }}
        className="w-full min-h-10 cursor-pointer border-t border-neutral-100 py-1.5 text-[11px] font-medium text-neutral-500 transition-colors hover:bg-neutral-50 hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600"
      >
        Edit task
      </button>
    </div>
  );
}
