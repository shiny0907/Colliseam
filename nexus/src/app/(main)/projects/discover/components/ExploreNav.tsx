"use client";

// Explore's own navigation: a row of tabs under the page title. (Creating lives on the rail's + button.)
// (It used to be a second sidebar; one rail is enough.)
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { name: "Projects", href: "/projects/discover" },
  { name: "People", href: "/projects/discover/people" },
  { name: "Compatibility", href: "/projects/discover/compatibility" },
  { name: "How it works", href: "/projects/discover/help" },
];

export default function ExploreNav() {
  // addresses can end in a "/" (the live demo's do)
  const pathname = (usePathname() || "").replace(/\/+$/, "");
  const active = (href: string) => (href === "/projects/discover" ? pathname === href : pathname.startsWith(href));

  return (
    <div className="border-b border-blackLighter bg-black">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-4 px-4 pt-6 md:px-8 md:pt-8">
        <div className="flex flex-col gap-1">
          <h1 className="ds-h1">Explore</h1>
          <p className="ds-meta">Find a team that needs your skills, or people for your own project.</p>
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
