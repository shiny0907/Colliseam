// What the app does, in three cards: a row on computers, stacked with the icon beside the words on tablets, and
// stacked with the icon on top on phones.
import { ImageUp, SquareKanban, UserRoundSearch } from "lucide-react";

const FEATURES = [
  {
    title: "Work in one place",
    content: "Each project has its own chat, task board, calendar and sticky notes, so nobody has to ask where things are.",
    Icon: SquareKanban,
  },
  {
    title: "Show what you’re making",
    content: "Post your progress with pictures or code. Ask for feedback, or help someone who’s stuck.",
    Icon: ImageUp,
  },
  {
    title: "Find the right people",
    content: "Search by role, skill and hours a week. Look through someone’s past projects before you team up.",
    Icon: UserRoundSearch,
  },
];

const FeatureSec = () => (
  <section id="features" className="lp-section">
    <h2 className="lp-h2 mb-8 lg:mb-10">What you can do here</h2>

    <div className="grid gap-4 lg:grid-cols-3 lg:gap-6 2xl:gap-8">
      {FEATURES.map(({ title, content, Icon }) => (
        <article
          key={title}
          className="flex flex-col gap-6 rounded-3xl border border-white/10 bg-[#151515] p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8 lg:flex-col lg:items-start lg:gap-16 2xl:p-10"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary/15 text-[#8FB4FF] 2xl:size-16">
            <Icon className="size-7 2xl:size-8" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div>
            <h3 className="lp-h3 mb-3">{title}</h3>
            <p className="lp-body">{content}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
);

export default FeatureSec;
