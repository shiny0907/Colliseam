"use client";
// Project and repository cards, built on the design system (see src/ui/ds and the ds-* classes).
import Link from "next/link";
import { ChevronRight, ExternalLink, Github, Info, Lock, Star, UsersRound } from "lucide-react";
import { storageUrl } from "@/ui/ds";

export function ProjectAvatar({ name, src, size = 48 }: { name: string; src?: string | null; size?: number }) {
  const url = src ? storageUrl("projects", src) : storageUrl("projects", `${name}/avatar.png`);
  return (
    <img
      src={url}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 rounded-xl bg-blackLight object-cover"
    />
  );
}

export function ProjectsCard({
  name,
  description,
  isPrivate,
  onGithub,
  avatar,
  tags,
  members,
  badge,
}: {
  badge?: string;
  name: string;
  description: string;
  isPrivate?: boolean;
  onGithub?: boolean;
  avatar?: string | null;
  tags?: string[];
  members?: number;
}) {
  return (
    <Link href={`/project/${name}`} className="ds-card ds-card-hover group flex h-full flex-col gap-4 p-5">
      <div className="flex items-center gap-3">
        <ProjectAvatar name={name} src={avatar} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-white">{name}</p>
          <p className="flex items-center gap-1 text-xs font-medium text-white/50">
            {isPrivate ? <Lock size={12} strokeWidth={2} /> : null}
            {isPrivate ? "Private" : "Public project"}
          </p>
        </div>
        {onGithub && <Github size={18} strokeWidth={1.75} className="shrink-0 text-white/50" aria-label="On GitHub" />}
        {badge && <span className="ds-chip">{badge}</span>}
      </div>
      {description && <p className="line-clamp-3 text-sm leading-6 text-white/70">{description}</p>}
      {tags && tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((t) => (
            <span key={t} className="ds-tag">
              {t}
            </span>
          ))}
        </div>
      )}
      <div className="mt-auto flex items-center justify-between pt-1">
        <span className="flex items-center gap-1.5 text-sm text-white/60">
          <UsersRound size={16} strokeWidth={1.75} />
          {members ? `${members} members` : "Open team"}
        </span>
        <span className="ds-btn ds-btn-tertiary ds-btn-sm group-hover:bg-blackLighter">View</span>
      </div>
    </Link>
  );
}

export function ProjectCardWTask({ name, numTasks = 0, avatar }: { name: string; numTasks: number; avatar?: string | null }) {
  return (
    <Link href={`/project/${name}`} className="ds-card ds-card-hover group flex items-center gap-4 p-4">
      <ProjectAvatar name={name} src={avatar} size={48} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold text-white">{name}</p>
        <p className="text-sm text-white/60">
          {numTasks} {numTasks === 1 ? "task" : "tasks"}
        </p>
      </div>
      <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
    </Link>
  );
}

export function RepositoryCard({
  name,
  description,
  isPrivate,
  link,
  stars,
  owner,
}: {
  name: string;
  description: string;
  isPrivate: boolean;
  link: string;
  stars: string;
  owner: string;
}) {
  return (
    <div className="ds-card flex h-full flex-col gap-4 p-5">
      <div className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blackLight text-white/80">
          <Github size={20} strokeWidth={1.75} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-white">{name}</p>
          <p className="truncate text-xs font-medium text-white/50">
            {owner} · {isPrivate ? "Private" : "Public"}
          </p>
        </div>
        <Link
          href={`/projects/discover/repositories/insights/${name}?username=${owner}`}
          className="ds-icon-btn ds-icon-btn-sm"
          aria-label="Repository insights"
          title="Insights"
        >
          <Info size={18} strokeWidth={1.75} />
        </Link>
      </div>
      {description && <p className="line-clamp-3 text-sm leading-6 text-white/70">{description}</p>}
      <div className="mt-auto flex items-center justify-between pt-1">
        <span className="flex items-center gap-1.5 text-sm text-white/60">
          <Star size={16} strokeWidth={1.75} />
          {stars ?? 0}
        </span>
        <Link href={link || "#"} target="_blank" className="ds-btn ds-btn-tertiary ds-btn-sm">
          Open <ExternalLink size={14} strokeWidth={2} />
        </Link>
      </div>
    </div>
  );
}
