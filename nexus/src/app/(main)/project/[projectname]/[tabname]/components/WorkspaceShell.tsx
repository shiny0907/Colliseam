"use client";
// The workspace frame: the channel sidebar beside the page on wide screens. On phones the sidebar is a
// drawer, opened by the channels button in each page's header (ChannelHeader sends "colliseam:channels").
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { twMerge } from "tailwind-merge";

export default function WorkspaceShell({ sidebar, children }: { sidebar: ReactNode; project?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const search = useSearchParams();
  // picking a page or channel closes the drawer
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener("colliseam:channels", show);
    return () => window.removeEventListener("colliseam:channels", show);
  }, []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open]);

  return (
    <div className="flex h-full w-full overflow-hidden">
      {open && <div className="ds-fade-in fixed inset-0 z-[60] bg-black/60 md:hidden" onClick={() => setOpen(false)} />}
      <div className={twMerge("h-full shrink-0", "max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-[61] max-md:transition-transform max-md:duration-200", open ? "max-md:translate-x-0" : "max-md:-translate-x-full")}>
        {sidebar}
      </div>
      <div className="flex h-full min-w-0 flex-1 flex-col">
        <div className="scroll min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
