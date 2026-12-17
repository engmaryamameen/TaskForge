'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CalendarDays, Check, Clock3 } from 'lucide-react';
import type { Task } from '@/types';
import { TaskStatus } from '@/types';
import { getTaskDueLabel } from '@/features/tasks/lib/due-date-label';
import { BoardGripIcon } from '@/shared/assets/board-icons';

interface TaskBoardCardProps {
  task: Task;
  projectName: string;
  assigneeName?: string;
  onOpenDetails: (task: Task) => void;
}

const priorityTone = {
  urgent: 'bg-red-50 text-red-700',
  high: 'bg-amber-100 text-amber-800',
  medium: 'bg-indigo-100 text-indigo-800',
  low: 'bg-slate-100 text-slate-600',
};

export function TaskBoardCard({ task, projectName, assigneeName, onOpenDetails }: TaskBoardCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  const dueLabel = getTaskDueLabel(task.dueDate, task.status);
  const isDone = task.status === TaskStatus.DONE;
  const isOverdue = !isDone && (dueLabel === 'Overdue' || dueLabel === 'Due today');
  const initials = assigneeName?.split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }}
      className={`rounded-lg border bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,.06)] transition-[border-color,box-shadow] ${isDragging ? 'border-[#76D7C4] shadow-lg' : 'border-slate-200/90 hover:border-[#1F7A6E]/50 hover:shadow-md'}`}
    >
      <span className="inline-block max-w-full truncate rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-medium text-teal-800" title={projectName}>{projectName}</span>
      <div className="mt-2 flex min-w-0 items-start gap-1.5">
        <button type="button" aria-label={`Drag ${task.title} to another column`} className="flex h-6 w-4 shrink-0 cursor-grab touch-none items-center justify-center text-slate-400 hover:text-slate-700 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-[#1F7A6E]" {...attributes} {...listeners}>
          <BoardGripIcon className="h-3.5 w-3.5" />
        </button>
        {isDone && <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1F7A6E] text-white" aria-label="Done"><Check size={11} /></span>}
        <button type="button" onClick={() => onOpenDetails(task)} className={`min-w-0 flex-1 cursor-pointer text-left text-[13px] font-semibold leading-snug text-slate-800 hover:text-[#1F7A6E] focus-visible:outline-2 focus-visible:outline-[#1F7A6E] ${isDone ? 'text-slate-500 line-through decoration-slate-300' : ''}`}>{task.title}</button>
      </div>
      <div className="mt-3 flex min-w-0 items-center gap-1.5 pl-5 text-[10px]">
        {isDone ? <span className="font-semibold text-[#1F7A6E]">Done</span> : dueLabel ? <span className={`inline-flex min-w-0 items-center gap-1 truncate ${isOverdue ? 'font-semibold text-red-600' : 'text-slate-500'}`}>{isOverdue ? <Clock3 size={12} aria-hidden="true" /> : <CalendarDays size={12} aria-hidden="true" />}{dueLabel}</span> : <span className="text-slate-400">No due date</span>}
        <span className={`shrink-0 rounded-full px-1.5 py-0.5 font-semibold uppercase ${priorityTone[task.priority]}`}>{task.priority}</span>
        <span className="ml-auto flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-[#112226] text-[9px] font-bold text-white" title={assigneeName ?? 'Unassigned'} aria-label={assigneeName ?? 'Unassigned'}>{initials || '—'}</span>
      </div>
    </article>
  );
}
