'use client';

import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Paperclip, Download, Trash2, LoaderCircle } from 'lucide-react';
import Image from 'next/image';
import { tasksApi, type TaskAttachment } from '@/lib/api/tasks.api';
import { useOrgWorkspaceContext } from '@/features/organizations/hooks/useOrgWorkspaceContext';
import { useAuthStore } from '@/store/auth.store';

const allowed = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];

export function TaskAttachments({ taskId }: { taskId: string }) {
  const input = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  const { currentOrganizationId, hasValidOrgContext, orgs } = useOrgWorkspaceContext();
  const user = useAuthStore((state) => state.user);
  const [error, setError] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!pendingFile?.type.startsWith('image/')) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(pendingFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingFile]);
  const key = ['task-attachments', currentOrganizationId, taskId];
  const { data, isLoading } = useQuery({
    queryKey: key,
    queryFn: () => tasksApi.listAttachments(taskId).then((r) => r.data.data ?? []),
    enabled: hasValidOrgContext,
  });
  const upload = useMutation({
    mutationFn: (file: File) => tasksApi.uploadAttachment(taskId, file),
    onSuccess: async () => {
      setError('');
      await queryClient.invalidateQueries({ queryKey: key });
      setPendingFile(null);
    },
    onError: (e: Error) => setError(e.message || 'Upload failed. Try again.'),
  });
  const remove = useMutation({
    mutationFn: (id: string) => tasksApi.removeAttachment(taskId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
    onError: (e: Error) => setError(e.message || 'Could not remove the file.'),
  });

  async function download(file: TaskAttachment) {
    try {
      setError('');
      const response = await tasksApi.downloadAttachment(taskId, file.id);
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.fileName;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not download the file.');
    }
  }

  function choose(file?: File) {
    if (!file) return;
    if (!allowed.includes(file.type) || file.size === 0 || file.size > 5 * 1024 * 1024) {
      setError('Choose a PNG, JPEG, PDF, or text file up to 5 MB.');
      return;
    }
    setError('');
    setPendingFile(file);
    upload.mutate(file);
  }

  return (
    <section aria-labelledby="task-attachments-title">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h3 id="task-attachments-title" className="text-sm font-semibold text-neutral-900">Attachments</h3>
          <p className="mt-0.5 text-xs text-neutral-500">PNG, JPEG, PDF, or text · 5 MB each</p>
        </div>
        <input ref={input} type="file" className="sr-only" accept="image/png,image/jpeg,application/pdf,text/plain" onChange={(event) => { choose(event.target.files?.[0]); event.target.value = ''; }} aria-label="Choose a task attachment" />
        <button type="button" onClick={() => input.current?.click()} disabled={upload.isPending || (data?.length ?? 0) >= 20} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 text-sm font-semibold text-primary-700 transition-colors hover:border-primary-300 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:cursor-not-allowed disabled:opacity-50">
          {upload.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
          {upload.isPending ? 'Uploading' : 'Add file'}
        </button>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-danger-600">{error}</p>}
      {pendingFile && (
        <div className="mt-3 flex min-w-0 items-center gap-3 rounded-lg border border-primary-200 bg-primary-50/50 p-2">
          {previewUrl ? <Image src={previewUrl} alt={`Preview of ${pendingFile.name}`} width={52} height={52} unoptimized className="h-[52px] w-[52px] shrink-0 rounded-md object-cover" /> : <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-md bg-white text-primary-700"><Paperclip className="h-5 w-5" /></span>}
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-neutral-800" title={pendingFile.name}>{pendingFile.name}</p><p className="text-xs text-neutral-500">{upload.isPending ? 'Uploading…' : 'Upload failed'}</p></div>
          {!upload.isPending && <button type="button" onClick={() => upload.mutate(pendingFile)} className="min-h-9 rounded-md px-2 text-xs font-semibold text-primary-700 hover:bg-primary-100 focus-visible:outline-2 focus-visible:outline-primary-600">Retry</button>}
        </div>
      )}
      {isLoading ? <div className="mt-4 space-y-3" role="status" aria-label="Loading files">{[0, 1].map((item) => <div key={item} className="flex items-center gap-3 rounded-xl border border-neutral-100 bg-white px-3 py-3"><span className="h-9 w-9 animate-pulse rounded-lg bg-neutral-100" /><span className="h-4 w-2/3 animate-pulse rounded bg-neutral-100" /></div>)}</div> : data?.length ? (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {data.map((file) => (
            <li key={file.id} className="flex items-center gap-3 px-3 py-2.5">
              <Paperclip className="h-4 w-4 shrink-0 text-neutral-400" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-neutral-800" title={file.fileName}>{file.fileName}</p>
                <p className="text-xs text-neutral-500">{Math.ceil(file.byteSize / 1024)} KB</p>
              </div>
              <button type="button" onClick={() => download(file)} className="flex h-11 w-11 items-center justify-center rounded-lg text-primary-700 hover:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600" aria-label={`Download ${file.fileName}`}><Download className="h-4 w-4" /></button>
              {(file.uploadedBy === user?.id || orgs?.find((org) => org.id === currentOrganizationId)?.role === 'admin') && <button type="button" onClick={() => remove.mutate(file.id)} disabled={remove.isPending} className="flex h-11 w-11 items-center justify-center rounded-lg text-neutral-500 hover:bg-danger-50 hover:text-danger-600 focus-visible:outline-2 focus-visible:outline-danger-600" aria-label={`Remove ${file.fileName}`}><Trash2 className="h-4 w-4" /></button>}
            </li>
          ))}
        </ul>
      ) : <p className="mt-4 rounded-xl border border-dashed border-neutral-200 px-4 py-5 text-sm text-neutral-500">No files attached to this task.</p>}
    </section>
  );
}
