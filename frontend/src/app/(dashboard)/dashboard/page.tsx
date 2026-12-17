"use client";

import { useMemo } from "react";
import { useDashboardModals } from "@/components/layout/dashboard-modals-context";
import { useAuthStore } from "@/store/auth.store";
import { useOrganizations } from "@/features/organizations/hooks/useOrganizations";
import { useOrgWorkspaceContext } from "@/features/organizations/hooks/useOrgWorkspaceContext";
import { useProjects } from "@/features/projects/hooks/useProjects";
import { useTasks } from "@/features/tasks/hooks/useTasks";
import { useOrgMembers } from "@/features/organizations/hooks/useOrganizations";
import { useActivity } from "@/features/activity/hooks/useActivity";
import {
  NoOrganizationState,
  WorkspaceSelectionPrompt,
  DashboardHeader,
} from "@/features/dashboard/components";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { OperationalDashboard } from "@/features/dashboard/components/operational-dashboard";

export default function DashboardPage() {
  const { openTaskModal, openProjectModal, openInviteModal } =
    useDashboardModals();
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

  const allTasks = useMemo(() => tasksData?.data ?? [], [tasksData?.data]);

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
    return (
      <ErrorState
        onRetry={() => {
          refetchProjects();
          refetchTasks();
        }}
      />
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {header}
      <OperationalDashboard
        projects={projectsData?.data ?? []}
        tasks={allTasks}
        activities={activityItems}
        members={members}
        currentUserId={user?.id}
      />
    </div>
  );
}
