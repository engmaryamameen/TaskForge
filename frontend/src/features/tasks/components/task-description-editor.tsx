'use client';

import { useRef, useState } from 'react';
import { Bold, Italic, List, ListOrdered, Link2, Code2, Eye, Pencil, Strikethrough } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function TaskDescription({ children }: { children: string }) {
  return (
    <div className="space-y-3 break-words text-sm leading-6 text-neutral-700 [&_a]:font-medium [&_a]:text-primary-700 [&_a]:underline [&_code]:rounded [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:py-0.5 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:text-base [&_h2]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}

type Format = 'bold' | 'italic' | 'strike' | 'bullet' | 'number' | 'link' | 'code';

const formats = [
  { id: 'bold', label: 'Bold', icon: Bold },
  { id: 'italic', label: 'Italic', icon: Italic },
  { id: 'strike', label: 'Strikethrough', icon: Strikethrough },
  { id: 'bullet', label: 'Bulleted list', icon: List },
  { id: 'number', label: 'Numbered list', icon: ListOrdered },
  { id: 'link', label: 'Link', icon: Link2 },
  { id: 'code', label: 'Code', icon: Code2 },
] as const;

export function TaskDescriptionEditor({ value, onChange, id = 'task-desc' }: { value: string; onChange: (value: string) => void; id?: string }) {
  const input = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function format(kind: Format) {
    const field = input.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    const selection = value.slice(start, end);
    const before = value.slice(0, start);
    const after = value.slice(end);
    const wrap = (open: string, close = open, placeholder = 'text') => `${open}${selection || placeholder}${close}`;
    let insert = '';
    switch (kind) {
      case 'bold': insert = wrap('**'); break;
      case 'italic': insert = wrap('*'); break;
      case 'strike': insert = wrap('~~'); break;
      case 'code': insert = wrap('`'); break;
      case 'link': insert = `[${selection || 'link text'}](https://example.com)`; break;
      case 'bullet': insert = (selection || 'List item').split('\n').map((line) => `- ${line}`).join('\n'); break;
      case 'number': insert = (selection || 'List item').split('\n').map((line, index) => `${index + 1}. ${line}`).join('\n'); break;
    }
    onChange(before + insert + after);
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start, start + insert.length);
    });
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-neutral-700">Description <span className="font-normal text-neutral-400">optional</span></label>
        <div className="inline-flex rounded-lg bg-neutral-100 p-0.5" aria-label="Description view">
          <button type="button" onClick={() => setPreview(false)} aria-pressed={!preview} className={`inline-flex min-h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium ${!preview ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'}`}><Pencil className="h-3.5 w-3.5" /> Write</button>
          <button type="button" onClick={() => setPreview(true)} aria-pressed={preview} className={`inline-flex min-h-8 items-center gap-1 rounded-md px-2.5 text-xs font-medium ${preview ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-800'}`}><Eye className="h-3.5 w-3.5" /> Preview</button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-100">
        {!preview && <div className="flex flex-wrap gap-0.5 border-b border-neutral-100 bg-neutral-50/70 p-1.5" role="toolbar" aria-label="Format description">
          {formats.map(({ id: formatId, label, icon: Icon }) => <button key={formatId} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => format(formatId)} aria-label={label} title={label} className="flex h-9 w-9 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-white hover:text-primary-700 focus-visible:outline-2 focus-visible:outline-primary-500"><Icon className="h-4 w-4" /></button>)}
        </div>}
        {preview ? <div className="min-h-32 px-3.5 py-3">{value.trim() ? <TaskDescription>{value}</TaskDescription> : <p className="text-sm text-neutral-400">Your formatted description appears here.</p>}</div> : <textarea ref={input} id={id} value={value} onChange={(event) => onChange(event.target.value)} rows={5} maxLength={5000} placeholder="Add context, decisions, links, or next steps…" className="block min-h-32 w-full resize-y border-0 bg-transparent px-3.5 py-3 text-sm leading-6 text-neutral-800 outline-none placeholder:text-neutral-400" />}
      </div>
      <p className="mt-1.5 text-xs text-neutral-500">Format text with the toolbar or Markdown. Links and lists appear in preview.</p>
    </div>
  );
}
