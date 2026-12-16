'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { integrationsApi } from '@/lib/api/integrations.api';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { Role } from '@/types';
import { SettingsSection } from './settings-section';

export function ConnectionsSettingsCard({ currentRole }: { currentRole: Role | null }) {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [message, setMessage] = useState('');
  const queryClient = useQueryClient();
  const { currentOrganizationId, hasValidOrgContext } = useOrgWorkspaceContext();
  const queryKey = ['integrations', 'slack', currentOrganizationId];
  const githubQueryKey = ['integrations', 'github', currentOrganizationId];
  const { data: github, isLoading: githubLoading, isError: githubError } = useQuery({
    queryKey: githubQueryKey,
    queryFn: () => integrationsApi.githubStatus().then((response) => response.data.data!),
    enabled: hasValidOrgContext,
  });
  const startGithub = useMutation({
    mutationFn: () => integrationsApi.startGithub(),
    onSuccess: (response) => { window.location.assign(response.data.data!.url); },
    onError: () => setMessage('GitHub connection could not start. Please try again.'),
  });
  const disconnectGithub = useMutation({
    mutationFn: () => integrationsApi.disconnectGithub(),
    onSuccess: () => {
      setMessage('GitHub disconnected from your account.');
      void queryClient.invalidateQueries({ queryKey: githubQueryKey });
    },
    onError: () => setMessage('GitHub could not be disconnected. Please try again.'),
  });
  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () => integrationsApi.slackStatus().then((response) => response.data.data!),
    enabled: hasValidOrgContext,
  });
  const connect = useMutation({
    mutationFn: () => integrationsApi.connectSlack(webhookUrl.trim()),
    onSuccess: () => {
      setWebhookUrl('');
      setMessage('Slack connected. A test message was sent to the channel.');
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: () => setMessage('Connection failed. Check the webhook URL and try again.'),
  });
  const disconnect = useMutation({
    mutationFn: () => integrationsApi.disconnectSlack(),
    onSuccess: () => {
      setMessage('Slack disconnected. Task updates will stay in TaskForge.');
      void queryClient.invalidateQueries({ queryKey });
    },
    onError: () => setMessage('Could not disconnect Slack. Please try again.'),
  });

  return (
    <SettingsSection title="Connections" description="Keep task updates close to the team’s conversation.">
      <div className="mb-4 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">GitHub issues</h3>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-neutral-600">Connect your GitHub account to choose issues from repositories you can access. TaskForge only requests read access to issues.</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${github?.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>{githubLoading ? 'Checking…' : github?.connected ? `Connected as ${github.login}` : 'Not connected'}</span>
        </div>
        {githubError && <p className="mt-4 text-sm text-red-700">GitHub connection status is unavailable.</p>}
        {!github?.configured && !githubLoading && <p className="mt-4 text-sm text-neutral-500">GitHub connection will be available once the TaskForge GitHub App is configured.</p>}
        {github?.configured && !github.connected && <Button className="mt-5" type="button" loading={startGithub.isPending} onClick={() => startGithub.mutate()}>Connect GitHub</Button>}
        {github?.connected && <Button className="mt-5" type="button" variant="secondary" loading={disconnectGithub.isPending} onClick={() => disconnectGithub.mutate()}>Disconnect GitHub</Button>}
      </div>
      <div className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-neutral-900">Slack notifications</h3>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-neutral-600">Send task changes to a channel through a Slack incoming webhook. Task titles and status are included.</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${data?.connected ? 'bg-emerald-50 text-emerald-700' : 'bg-neutral-100 text-neutral-600'}`}>{isLoading ? 'Checking…' : data?.connected ? 'Connected' : 'Not connected'}</span>
        </div>
        {isError && <p className="mt-4 text-sm text-red-700">Connection status is unavailable.</p>}
        {currentRole === Role.ADMIN && !data?.connected && (
          <form className="mt-5 space-y-3" onSubmit={(event) => { event.preventDefault(); setMessage(''); connect.mutate(); }}>
            <Input id="slack-webhook" label="Incoming webhook URL" type="url" value={webhookUrl} onChange={(event) => setWebhookUrl(event.target.value)} placeholder="https://hooks.slack.com/services/…" autoComplete="off" required />
            <p className="text-xs leading-relaxed text-neutral-500">Connecting sends one test message. The URL is encrypted and never shown again.</p>
            <Button type="submit" loading={connect.isPending} disabled={!webhookUrl.trim()}>Connect Slack</Button>
          </form>
        )}
        {currentRole === Role.ADMIN && data?.connected && (
          <div className="mt-5">
            <Button type="button" variant="secondary" loading={disconnect.isPending} onClick={() => { if (window.confirm('Disconnect Slack for this workspace?')) disconnect.mutate(); }}>Disconnect Slack</Button>
          </div>
        )}
        {currentRole !== Role.ADMIN && <p className="mt-4 text-xs text-neutral-500">Workspace administrators manage this connection.</p>}
        {message && <p role="status" className="mt-4 text-sm text-neutral-700">{message}</p>}
      </div>
    </SettingsSection>
  );
}
