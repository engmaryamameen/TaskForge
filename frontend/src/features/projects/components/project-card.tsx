import Link from 'next/link';
import type { Project } from '@/types';
import { formatRelative } from '@/lib/utils';
import { IconArrowRight, IconCalendar } from '@/components/icons';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const updatedAt = project.updatedAt || project.createdAt;
  const hasDescription = Boolean(project.description?.trim());

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex min-w-0 items-center gap-4 border-b border-neutral-100 px-4 py-4 transition-colors last:border-b-0 hover:bg-primary-50/45 focus-visible:bg-primary-50 focus-visible:outline-2 focus-visible:outline-primary-600 sm:px-5"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-base font-semibold text-primary-800" aria-hidden="true">
        {project.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold text-neutral-900 transition-colors group-hover:text-primary-800">{project.name}</h3>
        <p className="mt-0.5 truncate text-sm text-neutral-600">{hasDescription ? project.description : 'Add a description to give your team context.'}</p>
      </div>
      <span className="hidden shrink-0 items-center gap-1.5 text-xs text-neutral-500 sm:flex"><IconCalendar className="h-3.5 w-3.5" />Updated {formatRelative(updatedAt)}</span>
      <IconArrowRight className="h-4 w-4 shrink-0 text-primary-700 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
