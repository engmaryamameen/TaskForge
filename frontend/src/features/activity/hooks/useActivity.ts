'use client';

import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { activityApi } from '@/lib/api/activity.api';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import type { ActivityListParams } from '@/types';

export const activityKeys = {
  all: ['activity'] as const,
  list: (params?: ActivityListParams) => ['activity', 'list', params] as const,
};

export function useActivity(params?: ActivityListParams) {
  const { hasValidOrgContext } = useOrgWorkspaceContext();

  return useQuery({
    queryKey: activityKeys.list(params),
    queryFn: () => activityApi.list(params).then((r) => r.data),
    enabled: hasValidOrgContext,
  });
}

export function useActivityHistory() {
  const { hasValidOrgContext } = useOrgWorkspaceContext();
  return useInfiniteQuery({
    queryKey: ['activity', 'history'],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => activityApi.list({ page: pageParam, limit: 100 }).then((r) => r.data),
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((count, page) => count + (page.data?.length ?? 0), 0);
      return loaded < (last.meta?.total ?? 0) ? pages.length + 1 : undefined;
    },
    enabled: hasValidOrgContext,
  });
}
