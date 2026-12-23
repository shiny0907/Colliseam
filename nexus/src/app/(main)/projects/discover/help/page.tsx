// Explore > How it works
import Link from "next/link";
import { FolderPlus, GitCompareArrows, Github, MessagesSquare, Search, UsersRound } from "lucide-react";

const STEPS = [
  {
    icon: Search,
    title: "Find a project",
    body: "Search Discover by name, skill or role. Use the Topic and Looking for chips to narrow it down to teams that need someone like you.",
  },
  {
    icon: UsersRound,
    title: "Ask to join",
    body: "Open a project to see who is on the team and which roles are open. Send a request and the owner gets a notification right away.",
  },
  {
    icon: MessagesSquare,
    title: "Build together",
    body: "Once you are in, the project has its own space: a dashboard, announcements, chat, a task board, sticky notes and discussions.",
  },
];

const MORE = [
  {
    icon: FolderPlus,
    title: "Start your own",
    body: "Create a project, say which roles you need and it shows up in Discover for everyone.",
    href: "/projects/create",
    cta: "Create a project",
  },
  {
    icon: Github,
    title: "Bring a GitHub repo",
    body: "Connect the Colliseam GitHub app to turn a repository into a project, or to search GitHub from Discover.",
    href: "/projects/discover/repositories",
    cta: "Connect GitHub",
  },
  {
    icon: GitCompareArrows,
    title: "Check the fit",
    body: "Compare two GitHub profiles to see how well two people would work together before you team up.",
    href: "/projects/discover/compatibility",
    cta: "Try Compatibility",
  },
];

export default function HowItWorks() {
  return (
    <div className="mx-auto flex w-full max-w-[1000px] flex-col gap-10 px-4 py-8 md:px-8 md:py-10">
      <section className="flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2 className="ds-h2">Three steps to a team</h2>
          <p className="ds-meta">Explore is where projects and people find each other.</p>
        </div>
        <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="ds-card ds-card-pad flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-[#8FB4FF]">
                  <s.icon size={20} strokeWidth={1.75} />
                </span>
                <span className="text-sm font-semibold text-white/30">0{i + 1}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="ds-h3">{s.title}</h3>
                <p className="text-sm leading-6 text-white/70">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-5">
        <h2 className="ds-h2">More you can do</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {MORE.map((m) => (
            <div key={m.title} className="ds-card ds-card-pad flex flex-col gap-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-blackLight text-white/80">
                <m.icon size={20} strokeWidth={1.75} />
              </span>
              <div className="flex flex-1 flex-col gap-1.5">
                <h3 className="ds-h3">{m.title}</h3>
                <p className="text-sm leading-6 text-white/70">{m.body}</p>
              </div>
              <Link href={m.href} className="ds-btn ds-btn-tertiary ds-btn-sm self-start">
                {m.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
