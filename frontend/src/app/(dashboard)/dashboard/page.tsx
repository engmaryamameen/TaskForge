'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useDashboardModals } from '@/components/layout/dashboard-modals-context';
import { useAuthStore } from '@/store/auth.store';
import { useOrganizations } from '@/features/organizations/hooks/useOrganizations';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useTasks } from '@/features/tasks/hooks/useTasks';
import { useOrgMembers } from '@/features/organizations/hooks/useOrganizations';
import { useActivity } from '@/features/activity/hooks/useActivity';
import {
  NoOrganizationState,
  WorkspaceSelectionPrompt,
  DashboardHeader,
  DashboardSetupBanner,
  DashboardKpiRow,
  WorkflowSummaryCard,
  RecentActivityCard,
} from '@/features/dashboard/components';
import { getDashboardMaturity } from '@/features/dashboard/hooks/useDashboardMaturity';
import { PageSkeleton } from '@/components/ui/page-skeleton';
import { ErrorState } from '@/components/ui/error-state';
import type { Task } from '@/types';
import { DashboardReveal } from '@/features/dashboard/components/dashboard-reveal';
import { FocusWork } from '@/features/dashboard/components/focus-work';

export default function DashboardPage() {
  const { openTaskModal, openProjectModal, openInviteModal } = useDashboardModals();
  const user = useAuthStore((s) => s.user);
  const {
    isLoading: orgsLoading,
    isError: orgsError,
    refetch: refetchOrgs,
  } = useOrganizations();

  const { hasAnyOrganization, hasValidOrgContext } = useOrgWorkspaceContext();

  const {
    data: projectsData,
    isLoading: projectsLoading,
    isError: projectsError,
    refetch: refetchProjects,
  } = useProjects();

  const {
    data: tasksData,
    isLoading: tasksLoading,
    isError: tasksError,
    refetch: refetchTasks,
  } = useTasks({
    limit: 100,
  });

  const { data: activityData } = useActivity({ limit: 10 });
  const { data: members, isLoading: membersLoading } = useOrgMembers();

  const totalProjects = projectsData?.meta?.total ?? 0;
  const totalTasks = tasksData?.meta?.total ?? 0;
  const allTasks = useMemo(() => tasksData?.data ?? [], [tasksData?.data]);

  const todoCount = useMemo(() => allTasks.filter((t: Task) => t.status === 'todo').length, [allTasks]);
  const inProgressCount = useMemo(
    () => allTasks.filter((t: Task) => t.status === 'in_progress').length,
    [allTasks],
  );
  const doneCount = useMemo(() => allTasks.filter((t: Task) => t.status === 'done').length, [allTasks]);
  const completionRate = totalTasks > 0 ? Math.round((doneCount / totalTasks) * 100) : 0;

  const maturity = getDashboardMaturity(totalProjects, totalTasks);

  const activityItems = activityData?.data ?? [];

  const header = (
    <DashboardHeader
      actionsDisabled={!hasValidOrgContext}
      onNewProject={openProjectModal}
      onNewTask={openTaskModal}
      onInvite={openInviteModal}
    />
  );

  if (orgsLoading) {
    return <PageSkeleton variant="dashboard" />;
  }

  if (orgsError) {
    return <ErrorState onRetry={() => refetchOrgs()} />;
  }

  if (!hasAnyOrganization) {
    return (
      <div className="space-y-6">
        {header}
        <NoOrganizationState />
      </div>
    );
  }

  if (!hasValidOrgContext) {
    return (
      <div className="space-y-6">
        {header}
        <WorkspaceSelectionPrompt />
      </div>
    );
  }

  const dataLoading = projectsLoading || tasksLoading || membersLoading;
  const dataError = projectsError || tasksError;

  if (dataLoading) {
    return <PageSkeleton variant="dashboard" />;
  }

  if (dataError) {
    return <ErrorState onRetry={() => { refetchProjects(); refetchTasks(); }} />;
  }

  if (totalProjects > 0 && totalTasks === 0) {
    return (
      <div className="space-y-6">
        {header}
        <DashboardSetupBanner variant="projects_no_tasks" onPrimary={openTaskModal} />
        <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6" aria-labelledby="dashboard-projects-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 id="dashboard-projects-title" className="text-base font-semibold text-neutral-900">Projects</h2>
              <p className="mt-1 text-sm text-neutral-500">Choose a project to see its board and tasks.</p>
            </div>
            <Link href="/projects" className="inline-flex min-h-11 items-center text-sm font-medium text-primary-700 hover:underline">View all projects</Link>
          </div>
          <ul className="mt-4 divide-y divide-neutral-100 border-t border-neutral-100">
            {(projectsData?.data ?? []).slice(0, 5).map((project) => (
              <li key={project.id}>
                <Link href={`/projects/${project.id}`} className="flex min-h-14 items-center justify-between gap-3 rounded-lg px-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-primary-600">
                  <span className="truncate">{project.name}</span>
                  <span aria-hidden="true" className="text-neutral-400">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  if (totalTasks < 5) {
    return (
      <div className="space-y-6">
        {header}
        <DashboardReveal direction="left"><DashboardKpiRow totalProjects={totalProjects} totalTasks={totalTasks} inProgressCount={inProgressCount} completionRate={completionRate} doneCount={doneCount} /></DashboardReveal>
        <DashboardReveal direction="left"><FocusWork tasks={allTasks} currentUserId={user?.id} /></DashboardReveal>
        <section className="grid gap-6 lg:grid-cols-12">
          <DashboardReveal direction="left" className="min-w-0 lg:col-span-7">
            <WorkflowSummaryCard
              todoCount={todoCount}
              inProgressCount={inProgressCount}
              doneCount={doneCount}
              totalTasks={totalTasks}
              completionRate={completionRate}
            />
          </DashboardReveal>
          <DashboardReveal direction="right" delay={80} className="min-w-0 lg:col-span-5">
            <RecentActivityCard
              activities={activityItems}
              members={members}
              currentUserId={user?.id}
              onCreateTask={openTaskModal}
            />
          </DashboardReveal>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {header}
      {maturity === 'no_projects' && <DashboardSetupBanner variant="no_projects" onPrimary={openProjectModal} />}
      {maturity !== 'no_projects' && (
        <>
          <DashboardReveal direction="left"><DashboardKpiRow totalProjects={totalProjects} totalTasks={totalTasks} inProgressCount={inProgressCount} completionRate={completionRate} doneCount={doneCount} /></DashboardReveal>
          <DashboardReveal direction="left">
            <FocusWork tasks={allTasks} currentUserId={user?.id} />
          </DashboardReveal>
          <section className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)]" aria-label="Workspace overview">
            <DashboardReveal direction="left" className="min-w-0">
              <WorkflowSummaryCard
                todoCount={todoCount}
                inProgressCount={inProgressCount}
                doneCount={doneCount}
                totalTasks={totalTasks}
                completionRate={completionRate}
              />
            </DashboardReveal>
            <DashboardReveal direction="right" delay={80} className="min-w-0">
              <RecentActivityCard
                activities={activityItems}
                members={members}
                currentUserId={user?.id}
                onCreateTask={openTaskModal}
              />
            </DashboardReveal>
          </section>
        </>
      )}
    </div>
  );
}
