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
      className="group relative flex min-h-40 flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white shadow-xs transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-large focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 sm:min-h-44"
    >
      {/* Soft top highlight on hover — no side stripe */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary-400/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        aria-hidden
      />

      <div className="flex flex-1 flex-col justify-between gap-6 p-5 sm:p-7">
        <div className="flex items-start gap-4 sm:gap-5">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-lg font-semibold tracking-tight text-primary-800 ring-1 ring-primary-100 transition-colors duration-300 group-hover:bg-primary-100 sm:h-14 sm:w-14"
            aria-hidden
          >
            {project.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary-700">Project</span>
            <h3 className="mt-1 text-lg font-semibold leading-snug tracking-tight text-neutral-900 transition-colors group-hover:text-primary-700 sm:text-xl">
              {project.name}
            </h3>
            {hasDescription ? (
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-600 line-clamp-2">
                {project.description}
              </p>
            ) : (
              <p className="mt-2 text-sm text-neutral-400">Add a description to give your team context.</p>
            )}
          </div>
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-primary-700 transition-[background-color,transform] duration-300 group-hover:translate-x-1 group-hover:bg-primary-50 sm:inline-flex" aria-hidden>
            <IconArrowRight className="h-4 w-4" />
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 pl-0 sm:pl-[4.5rem]">
          <div className="flex items-center gap-1.5 text-xs text-neutral-500">
            <IconCalendar className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
            <span>Updated {formatRelative(updatedAt)}</span>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-700 sm:hidden">
            Open project <IconArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
