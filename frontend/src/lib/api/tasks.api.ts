import { apiClient } from './client';
import { normalizeError } from './errors';
import type { ApiResponse, Task, TaskFilters, TaskStatus, TaskPriority } from '@/types';

export interface CreateTaskPayload {
  title: string;
  description?: string;
  githubIssueUrl?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignedTo?: string;
  dueDate?: string;
}

/** `assignedTo: null` clears assignee; omitted fields are unchanged. */
export type UpdateTaskPayload = Omit<Partial<CreateTaskPayload>, 'assignedTo' | 'githubIssueUrl'> & {
  assignedTo?: string | null;
  githubIssueUrl?: string | null;
};

export interface GithubIssueStatus {
  available: boolean;
  url: string;
  title?: string;
  state?: 'open' | 'closed';
  number?: number;
}

export interface TaskAttachment {
  id: string;
  taskId: string;
  uploadedBy: string;
  fileName: string;
  contentType: string;
  byteSize: number;
  createdAt: string;
}

export const tasksApi = {
  create(projectId: string, payload: CreateTaskPayload) {
    return apiClient.post<ApiResponse<Task>>(
      `/projects/${projectId}/tasks`,
      payload,
    ).catch(normalizeError);
  },

  listByProject(projectId: string, params?: TaskFilters) {
    return apiClient.get<ApiResponse<Task[]>>(
      `/projects/${projectId}/tasks`,
      { params },
    ).catch(normalizeError);
  },

  listAll(params?: TaskFilters) {
    return apiClient.get<ApiResponse<Task[]>>('/tasks', { params })
      .catch(normalizeError);
  },

  getById(id: string) {
    return apiClient.get<ApiResponse<Task>>(`/tasks/${id}`)
      .catch(normalizeError);
  },

  getGithubIssue(id: string) {
    return apiClient.get<ApiResponse<GithubIssueStatus>>(`/tasks/${id}/github-issue`)
      .catch(normalizeError);
  },

  listAttachments(id: string) {
    return apiClient.get<ApiResponse<TaskAttachment[]>>(`/tasks/${id}/attachments`).catch(normalizeError);
  },

  uploadAttachment(id: string, file: File) {
    const form = new FormData();
    form.append('file', file);
    return apiClient.post<ApiResponse<TaskAttachment>>(`/tasks/${id}/attachments`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30_000,
    }).catch(normalizeError);
  },

  downloadAttachment(id: string, attachmentId: string) {
    return apiClient.get<Blob>(`/tasks/${id}/attachments/${attachmentId}/download`, { responseType: 'blob' }).catch(normalizeError);
  },

  removeAttachment(id: string, attachmentId: string) {
    return apiClient.delete(`/tasks/${id}/attachments/${attachmentId}`).catch(normalizeError);
  },

  update(id: string, payload: UpdateTaskPayload) {
    return apiClient.patch<ApiResponse<Task>>(`/tasks/${id}`, payload)
      .catch(normalizeError);
  },

  delete(id: string) {
    return apiClient.delete<ApiResponse<void>>(`/tasks/${id}`)
      .catch(normalizeError);
  },
};
