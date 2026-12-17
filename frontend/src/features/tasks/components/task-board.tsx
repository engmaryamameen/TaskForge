'use client';

import Link from 'next/link';
import { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  useDroppable,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useUpdateTask } from '@/features/tasks/hooks/useTasks';
import { TaskBoardCard } from './task-board-card';
import { TaskModal } from './task-modal';
import { TaskDetailsDrawer } from './task-details-drawer';
import type { Project, Task } from '@/types';
import { TaskStatus } from '@/types';
import { formatTaskStatus } from '@/lib/utils';
import { IconPlus } from '@/components/icons';
import { useToast } from '@/components/toast/toast-provider';
import { Button } from '@/components/ui/button';
import { Inbox } from 'lucide-react';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';

interface TaskBoardProps {
  tasks: Task[];
  projects?: Project[];
  projectId?: string;
  /** When true, empty columns explain that tasks may exist but are hidden by URL/query filters. */
  hasActiveFilters?: boolean;
}

const COLUMNS: TaskStatus[] = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.READY_FOR_REVIEW, TaskStatus.READY_FOR_QA, TaskStatus.IN_QA, TaskStatus.DONE];

/** Droppable column wrapper — ensures empty columns accept drops */
function DroppableColumn({
  id,
  isEmpty,
  children,
}: {
  id: string;
  isEmpty: boolean;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`min-h-[220px] rounded-xl p-3 transition-[background-color,box-shadow] duration-200 ${
        isOver
          ? 'bg-primary-50 ring-2 ring-primary-300 ring-inset'
          : 'bg-[#F1F5F9]/80'
      }`}
    >
      {children}
      {isOver && isEmpty && (
        <div className="flex items-center justify-center rounded-lg border-2 border-dashed border-primary-300 bg-primary-50/50 p-6 text-xs font-semibold text-primary-700">
          Drop here
        </div>
      )}
    </div>
  );
}

function EmptyColumnPlaceholder({
  onCreate,
  hasActiveFilters,
}: {
  onCreate: () => void;
  hasActiveFilters: boolean;
}) {
  if (hasActiveFilters) {
    return (
      <div className="rounded-lg border border-dashed border-primary-200/70 bg-primary-50/40 px-3 py-6 text-center">
        <p className="text-[13px] font-medium text-neutral-800">No matching tasks</p>
        <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-600">
          Tasks may still exist in this column—they can be hidden by your filters. Clear filters to see the full board.
        </p>
        <Link
          href="/tasks"
          className="mt-3 inline-block cursor-pointer text-[12px] font-semibold text-primary-600 hover:text-primary-700"
        >
          Clear filters
        </Link>
        <Button variant="outline" size="xs" className="mt-4 w-full cursor-pointer" onClick={onCreate}>
          Create task
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-dashed border-slate-300/90 bg-white/40 px-3 py-7 text-center">
      <Inbox size={19} strokeWidth={1.5} className="mx-auto mb-2 text-slate-400" aria-hidden="true" />
      <p className="text-[13px] font-medium text-neutral-700">No tasks here</p>
      <p className="mt-1 text-[11px] text-neutral-500">
        Drop a task here or add one.
      </p>
      <Button variant="outline" size="xs" className="mt-3 cursor-pointer" onClick={onCreate}>
        Add task
      </Button>
    </div>
  );
}

export function TaskBoard({ tasks, projects = [], projectId, hasActiveFilters = false }: TaskBoardProps) {
  const updateTask = useUpdateTask();
  const toast = useToast();
  const { data: members } = useOrgMembers();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const [createInStatus, setCreateInStatus] = useState<TaskStatus | null>(null);
  const [mobileStatus, setMobileStatus] = useState<TaskStatus>(TaskStatus.TODO);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const projectNames = useMemo(() => new Map(projects.map((project) => [project.id, project.name])), [projects]);
  const assigneeNames = useMemo(() => new Map((members ?? []).map((member) => [
    member.userId,
    member.user ? `${member.user.firstName} ${member.user.lastName}`.trim() : '',
  ])), [members]);

  const grouped = useMemo(() => {
    const map: Record<TaskStatus, Task[]> = {
      [TaskStatus.TODO]: [],
      [TaskStatus.IN_PROGRESS]: [],
      [TaskStatus.READY_FOR_REVIEW]: [],
      [TaskStatus.READY_FOR_QA]: [],
      [TaskStatus.IN_QA]: [],
      [TaskStatus.DONE]: [],
    };
    for (const task of tasks) {
      if (map[task.status]) {
        map[task.status].push(task);
      }
    }
    return map;
  }, [tasks]);

  const activeTask = activeId ? tasks.find((t) => t.id === activeId) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const overId = over.id as string;
    let targetStatus: TaskStatus | undefined;

    if (COLUMNS.includes(overId as TaskStatus)) {
      targetStatus = overId as TaskStatus;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) targetStatus = overTask.status;
    }

    if (!targetStatus || targetStatus === task.status) return;
    if (updateTask.isPending) return;

    updateTask.mutate(
      { id: taskId, payload: { status: targetStatus } },
      {
        onError: () => {
          toast.error({
            title: 'Could not update status',
            description: 'Check your connection and try again.',
          });
        },
      },
    );
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-neutral-100 p-1 md:hidden" aria-label="Board status">
          {COLUMNS.map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={mobileStatus === status}
              onClick={() => setMobileStatus(status)}
              className={`min-h-11 shrink-0 rounded-lg px-3 text-xs font-semibold transition-colors ${mobileStatus === status ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600'}`}
            >
              {formatTaskStatus(status)} <span className="ml-1 tabular-nums text-neutral-500">{grouped[status].length}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-col items-start gap-5 pb-6 md:flex-row md:gap-4 md:overflow-x-auto">
          {COLUMNS.map((status) => (
            <div key={status} className={`${mobileStatus === status ? 'block' : 'hidden'} w-full min-w-0 md:block md:w-[272px] md:min-w-[272px] md:shrink-0`}>
              <div className="mb-3 hidden items-center justify-between px-1 py-1.5 md:flex">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-600">
                  <span aria-hidden="true" className={`h-[7px] w-[7px] rounded-full ${status === TaskStatus.DONE ? 'bg-[#1F7A6E]' : status === TaskStatus.IN_PROGRESS ? 'bg-amber-500' : status === TaskStatus.READY_FOR_REVIEW ? 'bg-indigo-500' : status === TaskStatus.READY_FOR_QA || status === TaskStatus.IN_QA ? 'bg-sky-500' : 'bg-slate-500'}`} />
                  {formatTaskStatus(status)}
                </span>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-semibold tabular-nums text-neutral-600 ring-1 ring-neutral-200">
                  {grouped[status].length}
                </span>
              </div>

              <DroppableColumn id={status} isEmpty={grouped[status].length === 0}>
                <SortableContext
                  id={status}
                  items={grouped[status].map((t) => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2.5">
                    {grouped[status].length === 0 && (
                      <EmptyColumnPlaceholder
                        hasActiveFilters={hasActiveFilters}
                        onCreate={() => setCreateInStatus(status)}
                      />
                    )}
                    {grouped[status].map((task) => (
                      <TaskBoardCard
                        key={task.id}
                        task={task}
                        projectName={projectNames.get(task.projectId) ?? 'Project'}
                        assigneeName={assigneeNames.get(task.assignedTo ?? '') || undefined}
                        onOpenDetails={setDetailsTask}
                      />
                    ))}
                  </div>
                </SortableContext>

                <button
                  type="button"
                  onClick={() => setCreateInStatus(status)}
                  className="mt-1.5 flex w-full cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-[13px] text-neutral-500 transition-colors hover:bg-neutral-200/80 hover:text-neutral-800"
                >
                  <IconPlus className="h-4 w-4" />
                  Add task
                </button>
              </DroppableColumn>
            </div>
          ))}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeTask && (
            <div className="w-[268px] rounded-lg border border-primary-300 bg-white px-3 py-2.5 shadow-lg ring-2 ring-primary-100">
              <p className="text-[13px] font-semibold text-neutral-900">{activeTask.title}</p>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TaskDetailsDrawer
        task={detailsTask}
        isOpen={!!detailsTask}
        onClose={() => setDetailsTask(null)}
        onEdit={(t) => setEditingTask(t)}
      />

      <TaskModal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        projectId={projectId || editingTask?.projectId}
        task={editingTask ?? undefined}
      />

      <TaskModal
        isOpen={!!createInStatus}
        onClose={() => setCreateInStatus(null)}
        projectId={projectId}
        defaultStatus={createInStatus ?? undefined}
      />
    </>
  );
}
