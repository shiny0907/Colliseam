"use client";

// Explore's own navigation: a row of tabs under the page title, with Create project on the right.
// (It used to be a second sidebar; one rail is enough.)
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";

const TABS = [
  { name: "Discover", href: "/projects/discover" },
  { name: "Your projects", href: "/projects/discover/view-projects" },
  { name: "Compatibility", href: "/projects/discover/compatibility" },
  { name: "How it works", href: "/projects/discover/help" },
];

export default function ExploreNav() {
  const pathname = usePathname() || "";
  const active = (href: string) => (href === "/projects/discover" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="border-b border-blackLighter bg-black">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-4 pt-6 md:px-8 md:pt-8">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="ds-h1">Explore</h1>
            <p className="ds-meta">Find a team that needs your skills, or people for your own project.</p>
          </div>
          <Link href="/projects/create" className="ds-btn ds-btn-primary shrink-0">
            <Plus size={18} strokeWidth={2.25} />
            <span className="hidden sm:inline">Create project</span>
          </Link>
        </div>
        <nav className="no-scrollbar -mb-px flex gap-6 overflow-x-auto">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className={`ds-utab whitespace-nowrap ${active(t.href) ? "ds-utab-active" : ""}`}>
              {t.name}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
