// Colliseam design system components. Styles live in app/globals.css (the ds-* classes).
import Link from "next/link";
import type { ReactNode, ButtonHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

const STORAGE = `${process.env.NEXT_PUBLIC_SUPABASE_URL || ""}/storage/v1/object/public`;

/** Full picture address for a file in a storage bucket. Leaves full addresses alone. */
export function storageUrl(bucket: string, file?: string | null, fallback = "") {
  if (!file) return fallback;
  if (/^(https?:|data:|blob:|\/)/.test(file)) return file;
  return `${STORAGE}/${bucket}/${file}`;
}
export const avatarUrl = (file?: string | null) => storageUrl("avatars", file, `${STORAGE}/avatars/default.svg`);

// ---------- Button ----------
type Variant = "primary" | "secondary" | "tertiary" | "outline" | "danger" | "danger-outline" | "ghost";
type Size = "sm" | "md" | "lg";
// Full class names, written out so Tailwind finds them when it scans this file.
const VARIANT: Record<Variant, string> = {
  primary: "ds-btn-primary",
  secondary: "ds-btn-secondary",
  tertiary: "ds-btn-tertiary",
  outline: "ds-btn-outline",
  danger: "ds-btn-danger",
  "danger-outline": "ds-btn-danger-outline",
  ghost: "ds-btn-ghost",
};
const SIZE: Record<Size, string> = { sm: "ds-btn-sm", md: "", lg: "ds-btn-lg" };
export const btnClass = (variant: Variant = "primary", size: Size = "md", block?: boolean, className?: string) =>
  twMerge("ds-btn", VARIANT[variant], SIZE[size], block && "ds-btn-block", className);

export function Button({
  variant = "primary",
  size = "md",
  block,
  href,
  className,
  children,
  ...rest
}: { variant?: Variant; size?: Size; block?: boolean; href?: string; className?: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const cls = btnClass(variant, size, block, className);
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}

export function IconButton({
  label,
  filled,
  small,
  className,
  children,
  ...rest
}: { label: string; filled?: boolean; small?: boolean; className?: string; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button aria-label={label} title={label} className={twMerge("ds-icon-btn", small && "ds-icon-btn-sm", filled && "ds-icon-btn-filled", className)} {...rest}>
      {children}
    </button>
  );
}

// ---------- Avatar ----------
const AVATAR = { xs: "size-6", sm: "size-8", md: "size-10", lg: "size-12", xl: "size-16", "2xl": "size-24", "3xl": "size-32" } as const;
export type PresenceStatus = "active" | "away" | "dnd" | "offline";
const DOT = { xs: "size-2.5 border-[1.5px]", sm: "size-3 border-2", md: "size-3.5 border-2", lg: "size-3.5 border-2", xl: "size-4 border-[3px]", "2xl": "size-5 border-[3px]", "3xl": "size-6 border-4" } as const;
export const PRESENCE_LABEL: Record<PresenceStatus, string> = { active: "Active", away: "Away", dnd: "Do not disturb", offline: "Offline" };

// Plain dots: green active, amber away, red do not disturb. Offline shows nothing.
// ring: the color behind the avatar, so the dot looks cut out of it.
export function PresenceDot({ status, size = "md", ring = "border-black", className }: { status?: PresenceStatus; size?: keyof typeof DOT; ring?: string; className?: string }) {
  if (!status || status === "offline") return null;
  return (
    <span
      role="img"
      aria-label={PRESENCE_LABEL[status]}
      title={PRESENCE_LABEL[status]}
      className={twMerge(
        "pointer-events-auto absolute bottom-0 right-0 flex items-center justify-center rounded-full",
        DOT[size],
        ring,
        status === "active" && "bg-[#22C55E]",
        status === "away" && "bg-[#F5A524]",
        status === "dnd" && "bg-[#F04848]",
        className,
      )}
    >
    </span>
  );
}

export function Avatar({
  src,
  alt = "",
  size = "md",
  className,
  status,
  ring,
}: {
  src?: string | null;
  alt?: string;
  size?: keyof typeof AVATAR;
  className?: string;
  status?: PresenceStatus;
  ring?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={src || avatarUrl(null)} alt={alt} className={twMerge("ds-avatar", AVATAR[size], className)} loading="lazy" />;
  if (status === undefined) return img;
  return (
    <span className="relative inline-flex shrink-0">
      {img}
      <PresenceDot status={status} size={size} ring={ring} />
    </span>
  );
}

export function AvatarStack({ people, max = 5, size = "sm" }: { people: { src?: string | null; alt?: string }[]; max?: number; size?: keyof typeof AVATAR }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((p, i) => (
        <Avatar key={i} src={p.src} alt={p.alt} size={size} className="ring-2 ring-black" />
      ))}
      {rest > 0 && <span className={twMerge("ds-avatar flex items-center justify-center text-xs font-semibold text-white ring-2 ring-black", AVATAR[size])}>+{rest}</span>}
    </div>
  );
}

// ---------- Tags ----------
export function Tag({ children, href, className }: { children: ReactNode; href?: string; className?: string }) {
  if (href) return <Link href={href} className={twMerge("ds-tag", className)}>{children}</Link>;
  return <span className={twMerge("ds-tag", className)}>{children}</span>;
}
export function Chip({ children, primary, className }: { children: ReactNode; primary?: boolean; className?: string }) {
  return <span className={twMerge("ds-chip", primary && "ds-chip-primary", className)}>{children}</span>;
}

// ---------- Surfaces ----------
export function Card({ children, className, pad = true, hover, href }: { children: ReactNode; className?: string; pad?: boolean; hover?: boolean; href?: string }) {
  const cls = twMerge("ds-card", pad && "ds-card-pad", hover && "ds-card-hover", className);
  if (href) return <Link href={href} className={twMerge(cls, "block")}>{children}</Link>;
  return <div className={cls}>{children}</div>;
}

export function PageHeader({ title, subtitle, actions, className }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; className?: string }) {
  return (
    <header className={twMerge("ds-page-header", className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="ds-display">{title}</h1>
        {subtitle && <p className="ds-meta md:text-base">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </header>
  );
}

export function SectionHeader({ title, count, action, className }: { title: ReactNode; count?: number | string; action?: ReactNode; className?: string }) {
  return (
    <div className={twMerge("flex items-end justify-between gap-4", className)}>
      <h2 className="ds-h1 flex items-baseline gap-2">
        {title}
        {count !== undefined && <span className="text-base font-medium text-white/50">{count}</span>}
      </h2>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="ds-empty">
      {icon && <div className="mb-1 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">{icon}</div>}
      <p className="ds-h3">{title}</p>
      {body && <p className="ds-meta max-w-sm">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

// ---------- Tabs ----------
export function PillTabs<T extends string>({ tabs, value, onChange, className }: { tabs: readonly T[]; value: T; onChange: (t: T) => void; className?: string }) {
  return (
    <div className={twMerge("ds-tabs", className)} role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)} className={twMerge("ds-tab", t === value && "ds-tab-active")}>
          {t}
        </button>
      ))}
    </div>
  );
}

export function UnderlineTabs<T extends string>({ tabs, value, onChange, className }: { tabs: readonly T[]; value: T; onChange: (t: T) => void; className?: string }) {
  return (
    <div className={twMerge("ds-utabs", className)} role="tablist">
      {tabs.map((t) => (
        <button key={t} role="tab" aria-selected={t === value} onClick={() => onChange(t)} className={twMerge("ds-utab", t === value && "ds-utab-active")}>
          {t}
        </button>
      ))}
    </div>
  );
}
