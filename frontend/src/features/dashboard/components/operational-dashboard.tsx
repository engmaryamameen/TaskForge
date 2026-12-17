"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  ArrowRight,
  Check,
  CircleCheck,
  Clock3,
  FolderKanban,
  ListTodo,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import type { Activity, Membership, Project, Task } from "@/types";
import { TaskStatus } from "@/types";
import { useUpdateTask } from "@/features/tasks/hooks/useTasks";
import { formatRelative } from "@/lib/utils";
import {
  formatActivityLine,
  resolveActorDisplayName,
} from "@/features/dashboard/lib/activity-format";
import { useToast } from "@/components/toast/toast-provider";
import { TaskDetailsDrawer } from "@/features/tasks/components/task-details-drawer";
import { EmptyDeadlineIllustration } from "@/shared/assets/empty-deadline-illustration";

type Props = {
  projects: Project[];
  tasks: Task[];
  activities: Activity[];
  members?: Membership[];
  currentUserId?: string;
};
type Filter = "all" | "today" | "high" | "overdue";
const panel = "rounded-xl bg-white p-5 shadow-[0_5px_24px_rgba(15,23,42,.075)]";
const dayKey = (value: string) => value.slice(0, 10);
const localDayKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const today = () => localDayKey(new Date());
const priorityRank: Record<Task["priority"], number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};
function dueLabel(value: string | null) {
  if (!value) return "No date";
  const key = dayKey(value);
  if (key === today()) return "Due today";
  if (key < today()) return "Overdue";
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (key === localDayKey(tomorrow)) return "Due tomorrow";
  return `Due ${new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}
function Kpi({
  label,
  value,
  detail,
  Icon,
  rate,
  tone,
}: {
  label: string;
  value: string | number;
  detail: string;
  Icon: typeof FolderKanban;
  rate?: number;
  tone: "violet" | "amber" | "blue" | "green";
}) {
  const tones = {
    violet: "border-[#d9d5fa] bg-[#f0efff] text-[#5546d7]",
    amber: "border-[#f8e5ad] bg-[#fff9e9] text-[#c47b10]",
    blue: "border-[#cfdefa] bg-[#eff6ff] text-[#2864d6]",
    green: "border-[#bce9d4] bg-[#ecfaf2] text-[#148b68]",
  };
  return (
    <div className={panel}>
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{label}</span>
        <span className={`flex h-11 w-11 items-center justify-center rounded-xl border ${tones[tone]}`}>
          <Icon size={24} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <strong className="text-3xl font-bold tracking-[-.03em] tabular-nums text-slate-900">
          {value}
        </strong>
        {rate !== undefined && (
          <svg
            viewBox="0 0 44 44"
            className="h-10 w-10 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="#E2E8F0"
              strokeWidth="5"
            />
            <circle
              cx="22"
              cy="22"
              r="17"
              fill="none"
              stroke="#1F7A6E"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${rate * 1.068} 107`}
              className="transition-all duration-500"
            />
          </svg>
        )}
      </div>
      <p className="mt-2 text-xs text-slate-500">{detail}</p>
    </div>
  );
}
export function OperationalDashboard({
  projects,
  tasks,
  activities,
  members,
  currentUserId,
}: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [detailsTask, setDetailsTask] = useState<Task | null>(null);
  const selectedDayLabel = selectedDay
    ? new Date(`${selectedDay}T12:00:00`).toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : null;
  const updateTask = useUpdateTask();
  const toast = useToast();
  const open = tasks.filter((t) => t.status !== "done");
  const mine = open.filter((t) => t.assignedTo === currentUserId);
  const done = tasks.length - open.length;
  const rate = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  const high = mine.filter(
    (t) => t.priority === "urgent" || t.priority === "high",
  );
  const dueToday = mine.filter(
    (t) => t.dueDate && dayKey(t.dueDate) === today(),
  );
  const overdue = mine.filter((t) => t.dueDate && dayKey(t.dueDate) < today());
  const visible = useMemo(
    () =>
      mine
        .filter((t) => {
          if (selectedDay && (!t.dueDate || dayKey(t.dueDate) !== selectedDay))
            return false;
          if (filter === "today")
            return t.dueDate && dayKey(t.dueDate) === today();
          if (filter === "high")
            return t.priority === "urgent" || t.priority === "high";
          if (filter === "overdue")
            return t.dueDate && dayKey(t.dueDate) < today();
          return true;
        })
        .sort(
          (a, b) =>
            priorityRank[a.priority] - priorityRank[b.priority] ||
            (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"),
        ),
    [mine, filter, selectedDay],
  );
  const names = new Map(
    (members ?? []).map((m) => [
      m.userId,
      `${m.user?.firstName ?? ""} ${m.user?.lastName ?? ""}`.trim() ||
        m.user?.email ||
        "Member",
    ]),
  );
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      key: localDayKey(d),
      name: d.toLocaleDateString(undefined, { weekday: "short" }),
      date: d.getDate(),
    };
  });
  return (
    <div className="space-y-5">
      <section
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Workspace at a glance"
      >
        <Kpi
          label="Projects"
          value={projects.length}
          detail="In this workspace"
          Icon={FolderKanban}
          tone="violet"
        />
        <Kpi
          label="My open tasks"
          value={mine.length}
          detail={`${dueToday.length} due today · ${overdue.length} overdue`}
          Icon={ListTodo}
          tone="amber"
        />
        <Kpi
          label="In progress"
          value={tasks.filter((t) => t.status === "in_progress").length}
          detail="Across all projects"
          Icon={Clock3}
          tone="blue"
        />
        <Kpi
          label="Finished"
          value={`${rate}%`}
          detail={`${done} of ${tasks.length} completed`}
          Icon={CircleCheck}
          tone="green"
          rate={rate}
        />
      </section>
      <div className="grid items-stretch gap-4 lg:grid-cols-12">
        <section
          className={`${panel} flex min-h-0 min-w-0 flex-col overflow-hidden lg:col-span-8 lg:h-0 lg:min-h-full`}
          aria-labelledby="priority-heading"
        >
          <h2
            id="priority-heading"
            className="text-base font-bold tracking-[-.03em] text-slate-900"
          >
            {selectedDayLabel
              ? `Tasks due ${selectedDayLabel}`
              : "My priority tasks"}
          </h2>
          {selectedDayLabel && (
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xs text-slate-600">
                Showing your open tasks due on {selectedDayLabel}.
              </p>
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="min-h-8 cursor-pointer text-xs font-semibold text-[#1F7A6E] hover:text-[#15594f] focus-visible:outline-2 focus-visible:outline-[#1F7A6E]"
              >
                Clear date filter
              </button>
            </div>
          )}
          <div
            role="tablist"
            aria-label="Task filters"
            className="mt-4 flex gap-5 overflow-x-auto border-b border-slate-200"
          >
            {(
              [
                ["all", `All (${mine.length})`],
                ["today", `Due today (${dueToday.length})`],
                ["high", `High priority (${high.length})`],
                ["overdue", `Overdue (${overdue.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                onClick={() => {
                  setFilter(key);
                  setSelectedDay(null);
                }}
                className={`-mb-px min-h-10 shrink-0 border-b-2 text-xs font-semibold ${filter === key ? "border-[#1F7A6E] text-[#1F7A6E]" : "border-transparent text-slate-500 hover:text-slate-900"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {visible.length ? (
            <ul className="min-h-0 flex-1 divide-y divide-slate-100 overflow-y-auto overscroll-contain px-1.5 [scrollbar-color:#a8cbc7_transparent]">
              {visible.map((t) => (
                <li
                  key={t.id}
                  className="flex min-h-12 items-center gap-3 py-2"
                >
                  <button
                    type="button"
                    disabled={updateTask.isPending}
                    aria-label={`Mark ${t.title} complete`}
                    onClick={() =>
                      updateTask.mutate(
                        { id: t.id, payload: { status: TaskStatus.DONE } },
                        {
                          onError: () =>
                            toast.error({
                              title: "Could not complete task",
                              description: "Try again in a moment.",
                            }),
                        },
                      )
                    }
                    className="group flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-transparent transition-[background-color,border-color,color,transform] duration-200 hover:scale-110 hover:border-[#1F7A6E] hover:bg-[#e9f6f2] hover:text-[#1F7A6E] focus-visible:outline-2 focus-visible:outline-[#1F7A6E] disabled:cursor-wait disabled:opacity-50 motion-reduce:transform-none"
                  >
                    <Check size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailsTask(t)}
                    className="min-w-0 flex-1 cursor-pointer truncate text-left text-sm font-medium text-slate-900 transition-colors hover:text-[#1F7A6E] focus-visible:outline-2 focus-visible:outline-[#1F7A6E]"
                  >
                    {t.title}
                  </button>
                  <span
                    className="hidden min-w-0 max-w-[min(34%,16rem)] shrink-0 truncate rounded-full bg-slate-100 px-2.5 py-1 text-[11px] text-slate-600 sm:block"
                    title={
                      projects.find((p) => p.id === t.projectId)?.name ??
                      "Project"
                    }
                  >
                    {projects.find((p) => p.id === t.projectId)?.name ??
                      "Project"}
                  </span>
                  <span className="whitespace-nowrap text-[11px] tabular-nums text-slate-500">
                    {dueLabel(t.dueDate)}
                  </span>
                  <span
                    className={`hidden rounded-full px-2 py-1 text-[10px] font-semibold capitalize md:block ${t.priority === "urgent" || t.priority === "high" ? "bg-amber-100 text-amber-800" : t.priority === "medium" ? "bg-indigo-100 text-indigo-800" : "bg-slate-100 text-slate-600"}`}
                  >
                    {t.priority}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <div
              key={`${selectedDay ?? "none"}-${filter}`}
              className="empty-deadline-enter flex min-h-0 flex-1 flex-col items-center justify-center px-4 py-5 text-center"
            >
              <EmptyDeadlineIllustration />
              <h3 className="mt-2 text-base font-bold tracking-[-.02em] text-slate-900">
                {selectedDayLabel
                  ? "A clear day ahead"
                  : mine.length
                    ? "Nothing in this view"
                    : "Your list is clear"}
              </h3>
              <p className="mt-1 max-w-sm text-sm leading-6 text-slate-600">
                {selectedDayLabel
                  ? `No open tasks are due on ${selectedDayLabel}. Try another day or return to all tasks.`
                  : mine.length
                    ? "No open tasks match this filter. Choose another view to find your work."
                    : "Tasks assigned to you will appear here."}
              </p>
              {(selectedDay || filter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDay(null);
                    setFilter("all");
                  }}
                  className="mt-3 min-h-10 cursor-pointer rounded-full bg-[#e8f6f2] px-4 text-xs font-bold text-[#15594f] transition-colors hover:bg-[#d7f0e9] focus-visible:outline-2 focus-visible:outline-[#1F7A6E]"
                >
                  Show all my tasks
                </button>
              )}
            </div>
          )}
          <Link
            href="/tasks?assignee=me"
            className="mt-4 inline-flex min-h-10 shrink-0 items-center gap-2 self-start text-xs font-semibold text-[#1F7A6E] hover:underline"
          >
            See all {mine.length} open tasks <ArrowRight size={15} />
          </Link>
        </section>
        <div className="grid min-w-0 content-start gap-4 lg:col-span-4">
          <section
            className={`${panel} min-w-0`}
            aria-labelledby="projects-heading"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <h2
                id="projects-heading"
                className="text-base font-bold tracking-[-.03em] text-slate-900"
              >
                Active projects ({projects.length})
              </h2>
              <Link
                href="/projects"
                className="inline-flex min-h-9 items-center gap-1.5 text-xs font-semibold text-[#1F7A6E] transition-colors hover:text-[#15594f] focus-visible:outline-2 focus-visible:outline-[#1F7A6E]"
              >
                View all <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
            {projects.length ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {projects.slice(0, 4).map((p) => {
                  const list = tasks.filter((t) => t.projectId === p.id);
                  const progress = list.length
                    ? Math.round(
                        (list.filter((t) => t.status === "done").length /
                          list.length) *
                          100,
                      )
                    : 0;
                  return (
                    <li key={p.id} className="py-3 first:pt-0">
                      <Link
                        href={`/projects/${p.id}`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-[#1F7A6E]"
                      >
                        {p.name}
                      </Link>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="text-xs font-semibold tabular-nums text-[#1F7A6E]">
                          {progress}%
                        </span>
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#1F7A6E] transition-[width] duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                      <p className="mt-1 text-right text-[11px] text-slate-500">
                        {list.length} tasks
                      </p>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="py-9 text-sm text-slate-500">
                Projects you create will appear here.
              </p>
            )}
          </section>
          <section className={panel} aria-labelledby="deadlines-heading">
            <h2
              id="deadlines-heading"
              className="text-base font-bold tracking-[-.03em] text-slate-900"
            >
              7-day deadlines
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Select a day to filter your due tasks.
            </p>
            <div className="mt-5 grid grid-cols-7 gap-1">
              {week.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => {
                    setSelectedDay(selectedDay === d.key ? null : d.key);
                    setFilter("all");
                  }}
                  aria-pressed={selectedDay === d.key}
                  aria-label={`${d.name} ${d.date}, ${mine.filter((t) => t.dueDate && dayKey(t.dueDate) === d.key).length} tasks due`}
                  className={`flex min-h-16 flex-col items-center justify-center rounded-lg border text-xs ${selectedDay === d.key ? "border-[#1F7A6E] bg-[#ECF8F5] text-[#175F56]" : "border-slate-200 text-slate-600 hover:border-[#1F7A6E]"}`}
                >
                  <span>{d.name}</span>
                  <strong className="mt-1 tabular-nums">{d.date}</strong>
                  <span
                    className={`mt-1 h-1 w-1 rounded-full ${mine.some((t) => t.dueDate && dayKey(t.dueDate) === d.key) ? "bg-[#1F7A6E]" : "bg-transparent"}`}
                  />
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <section className={`${panel} min-w-0 lg:col-span-7 lg:col-start-6 lg:row-start-1`} aria-labelledby="recent-heading">
        <div className="flex items-center justify-between">
          <h2
            id="recent-heading"
            className="text-base font-bold tracking-[-.03em] text-slate-900"
          >
            Recent activity
          </h2>
          <Link
            href="/activity"
            className="text-xs font-semibold text-[#1F7A6E] hover:underline"
          >
            All activity →
          </Link>
        </div>
        {activities.length ? (
          <ol className="mt-4 divide-y divide-slate-100">
            {activities.slice(0, 4).map((a) => {
              const EventIcon = a.entityType === "project" ? PlusCircle : String(a.eventType).includes("status") ? RefreshCw : ActivityIcon;
              return (
              <li key={a.id} className="flex items-start justify-between gap-4 border-b border-slate-100 py-3.5 text-sm last:border-b-0">
                <span className="flex min-w-0 items-start gap-3">
                <EventIcon size={16} className="mt-0.5 shrink-0 text-[#1F7A6E]" aria-hidden="true" />
                <span className="min-w-0 text-slate-700">
                  {formatActivityLine(
                    a,
                    resolveActorDisplayName(
                      a.triggeredBy,
                      names,
                      currentUserId,
                    ),
                  )}
                </span>
                </span>
                <time className="shrink-0 text-[11px] text-slate-400">
                  {formatRelative(a.createdAt)}
                </time>
              </li>
            );})}
          </ol>
        ) : (
          <p className="py-8 text-sm text-slate-500">
            Recent workspace changes will appear here.
          </p>
        )}
      </section>
      <section className={`${panel} flex min-w-0 flex-col justify-between lg:col-span-5 lg:col-start-1 lg:row-start-1`} aria-labelledby="workload-heading">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 id="workload-heading" className="text-base font-bold tracking-[-.03em] text-slate-900">Team workload</h2>
            <Link href="/organizations" className="inline-flex min-h-9 items-center gap-1 text-xs font-semibold text-[#1F7A6E] hover:underline">Members <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {members?.length ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {[...members].sort((a,b) => open.filter(t => t.assignedTo === b.userId).length - open.filter(t => t.assignedTo === a.userId).length).slice(0,5).map(member => {
                const count = open.filter(t => t.assignedTo === member.userId).length;
                const name = names.get(member.userId) ?? "Member";
                const initials = name.split(/\s+/).slice(0,2).map(part => part[0]?.toUpperCase()).join("");
                return <li key={member.id} className="py-3.5 first:pt-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#112226] text-[11px] font-bold text-white" aria-hidden="true">{initials}</span>
                      <span className="min-w-0"><span className="block truncate text-sm font-semibold text-slate-900">{name}</span><span className="block text-xs capitalize text-slate-500">{member.role.toLowerCase()}</span></span>
                    </div>
                    <span className="shrink-0 text-right"><span className={`block text-xs font-semibold tabular-nums ${count >= 8 ? "text-red-600" : "text-slate-700"}`}>{count} {count === 1 ? "task" : "tasks"}</span>{count >= 8 && <span className="mt-1 inline-block rounded-full border border-amber-200/80 bg-amber-50 px-2 py-0.5 text-[11px] text-amber-700">High load</span>}</span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label={`${name} open tasks`} aria-valuemin={0} aria-valuemax={Math.max(8,count)} aria-valuenow={count}><div className={`h-full rounded-full ${count >= 8 ? "bg-amber-500" : "bg-[#1F7A6E]"}`} style={{width:`${Math.min(100,count/Math.max(8,count)*100)}%`}} /></div>
                </li>;
              })}
            </ul>
          ) : <p className="py-8 text-sm text-slate-500">Team members and their open tasks will appear here.</p>}
        </div>
        <div className="mt-4 border-t border-slate-100 pt-3.5 text-center"><Link href="/organizations" className="text-xs font-semibold text-[#1F7A6E] hover:underline">Invite teammates to distribute tasks <ArrowRight size={14} className="inline" aria-hidden="true" /></Link></div>
      </section>
      </div>
      <TaskDetailsDrawer
        task={detailsTask}
        isOpen={!!detailsTask}
        onClose={() => setDetailsTask(null)}
        onEdit={() => {}}
      />
    </div>
  );
}
