import { apiClient } from './client';
import { normalizeError } from './errors';
import type { ApiResponse } from '@/types';

export interface SlackConnectionStatus { connected: boolean }
export interface GithubConnectionStatus { configured: boolean; connected: boolean; login: string | null }
export interface GithubRepository { fullName: string; private: boolean }
export interface GithubIssue { number: number; title: string; url: string; state: string }

export const integrationsApi = {
  githubStatus() {
    return apiClient.get<ApiResponse<GithubConnectionStatus>>('/integrations/github').catch(normalizeError);
  },
  startGithub() {
    return apiClient.post<ApiResponse<{ url: string }>>('/integrations/github/start').catch(normalizeError);
  },
  disconnectGithub() {
    return apiClient.delete<ApiResponse<{ connected: boolean }>>('/integrations/github').catch(normalizeError);
  },
  githubRepositories() {
    return apiClient.get<ApiResponse<GithubRepository[]>>('/integrations/github/repositories').catch(normalizeError);
  },
  githubIssues(owner: string, repo: string) {
    return apiClient.get<ApiResponse<GithubIssue[]>>('/integrations/github/issues', { params: { owner, repo } }).catch(normalizeError);
  },
  slackStatus() {
    return apiClient.get<ApiResponse<SlackConnectionStatus>>('/integrations/slack').catch(normalizeError);
  },
  connectSlack(webhookUrl: string) {
    return apiClient.put<ApiResponse<SlackConnectionStatus>>('/integrations/slack', { webhookUrl }).catch(normalizeError);
  },
  disconnectSlack() {
    return apiClient.delete<ApiResponse<SlackConnectionStatus>>('/integrations/slack').catch(normalizeError);
  },
};
