// Living style guide: every token and component of the Colliseam design system.
import { Bell, Bookmark, Compass, Home, Mail, Plus, Search, Settings, Trash2, UserMinus, Users, UsersRound } from "lucide-react";
import { Avatar, AvatarStack, Button, Card, Chip, EmptyState, IconButton, PageHeader, SectionHeader, Tag, avatarUrl } from "@/ui/ds";
import PostCard from "@/ui/ds/PostCard";
import { PriorityChip } from "@/ui/ds/Tasks";

export const metadata = { title: "Colliseam | Design System" };

const colors = [
  ["primary", "#4178E6", "bg-primary"],
  ["primary hover", "#346FE5", "bg-primaryHover"],
  ["link / accent", "#8FB4FF", "bg-[#8FB4FF]"],
  ["white", "#FFFFFF", "bg-white"],
  ["black (page)", "#111111", "bg-black border border-blackLighter"],
  ["card", "#151515", "bg-[#151515] border border-blackLighter"],
  ["blackLight", "#222222", "bg-blackLight"],
  ["blackLighter (lines)", "#333333", "bg-blackLighter"],
  ["danger", "#FA0000", "bg-danger"],
  ["green", "#38FF4C", "bg-[#38FF4C]"],
  ["yellow", "#EFFF38", "bg-[#EFFF38]"],
];
const type = [
  ["Display", "ds-display", "32 / 40 bold. Page titles and greetings."],
  ["H1", "ds-h1", "28 / 36 bold. Section titles."],
  ["H2", "ds-h2", "20 / 28 semibold. Card and post titles."],
  ["H3", "ds-h3", "16 / 24 semibold. Names, list titles."],
  ["Body", "ds-body", "16 / 24 regular. Post and paragraph text."],
  ["Small", "ds-small", "14 / 20 regular. Dense text, messages."],
  ["Meta", "ds-meta", "14 / 20 medium, 60%. Times, counts, secondary info."],
  ["Caption", "ds-caption", "12 / 16 medium, 60%. Hints and footnotes."],
  ["Overline", "ds-overline", "12 / 16 semibold caps. Group labels."],
];
const spacing = [
  ["4", "Icon to label"],
  ["8", "Tag to tag, button to button"],
  ["12", "Avatar to name, list rows"],
  ["16", "Card to card, inside small cards"],
  ["24", "Card padding"],
  ["32", "Section to section, page padding"],
];

export default function DesignSystem() {
  return (
    <div className="ds-page">
      <PageHeader title="Design System" subtitle="One set of rules for every Colliseam screen. Built from the Figma style guide." />

      <section className="ds-section">
        <SectionHeader title="Color" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map(([name, hex, cls]) => (
            <div key={name} className="flex flex-col gap-2">
              <div className={`aspect-[4/3] rounded-xl ${cls}`} />
              <div>
                <p className="text-sm font-semibold text-white">{name}</p>
                <p className="ds-caption">{hex}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="ds-section">
        <SectionHeader title="Type" />
        <Card className="flex flex-col divide-y divide-blackLighter p-0 md:p-0">
          {type.map(([name, cls, note]) => (
            <div key={name} className="flex flex-col gap-1 px-4 py-4 md:flex-row md:items-baseline md:gap-6 md:px-6">
              <span className="ds-overline w-24 shrink-0">{name}</span>
              <span className={`${cls} flex-1`}>Find collaborators. Build your future.</span>
              <span className="ds-caption md:w-72 md:text-right">{note}</span>
            </div>
          ))}
        </Card>
        <p className="ds-meta">Inter for everything in the app. Bold is only for page titles and buttons.</p>
      </section>

      <section className="ds-section">
        <SectionHeader title="Spacing" />
        <Card className="flex flex-col gap-3">
          {spacing.map(([px, use]) => (
            <div key={px} className="flex items-center gap-4">
              <span className="ds-meta w-10 text-right">{px}</span>
              <span className="h-3 rounded-full bg-primary" style={{ width: Number(px) * 4 }} />
              <span className="ds-small">{use}</span>
            </div>
          ))}
        </Card>
      </section>

      <section className="ds-section">
        <SectionHeader title="Buttons" />
        <Card className="flex flex-col gap-6">
          {(
            [
              ["Primary", "primary"],
              ["Secondary", "secondary"],
              ["Tertiary", "tertiary"],
              ["Outline", "outline"],
              ["Danger", "danger"],
              ["Ghost", "ghost"],
            ] as const
          ).map(([label, v]) => (
            <div key={v} className="flex flex-wrap items-center gap-3">
              <span className="ds-overline w-24">{label}</span>
              <Button variant={v} size="sm">Small</Button>
              <Button variant={v}>Button</Button>
              <Button variant={v} size="lg">Large</Button>
              <Button variant={v} disabled>Disabled</Button>
            </div>
          ))}
          <div className="flex flex-wrap items-center gap-3">
            <span className="ds-overline w-24">With icon</span>
            <Button><Plus size={16} strokeWidth={2.5} /> New Project</Button>
            <Button variant="tertiary"><Users size={16} /> Join</Button>
            <IconButton label="Search"><Search size={20} /></IconButton>
            <IconButton label="Settings" filled><Settings size={20} /></IconButton>
          </div>
        </Card>
      </section>

      <section className="ds-section">
        <SectionHeader title="Tags, chips and tabs" />
        <Card className="flex flex-col gap-5">
          <p className="ds-small text-white/60">Three small pills, one size, one meaning each. Tabs are bigger because they switch the whole view.</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="ds-overline w-28">Tag: topics</span>
            {["Design", "UI/UX", "React", "Figma"].map((t) => <Tag key={t}>{t}</Tag>)}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="ds-overline w-28">Chip: labels</span>
            <Chip>Tips & Tricks</Chip>
            <Chip>Owner</Chip>
            <span className="ds-chip"><UsersRound size={12} strokeWidth={2} /> UI Designer</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="ds-overline w-28">Chip: filters</span>
            <button className="ds-chip ds-chip-active">Mobile</button>
            <button className="ds-chip">Web App</button>
            <button className="ds-chip">AI</button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="ds-overline w-28">Priority</span>
            <PriorityChip priority="high" />
            <PriorityChip priority="medium" />
            <PriorityChip priority="low" />
            <span className="ds-badge ml-4">4</span>
            <span className="ds-caption">count badge</span>
          </div>
          <div className="ds-tabs">
            <span className="ds-tab ds-tab-active">For You</span>
            <span className="ds-tab">Following</span>
            <span className="ds-tab">Explore</span>
          </div>
          <div className="ds-utabs">
            <span className="ds-utab ds-utab-active">Posted</span>
            <span className="ds-utab">Upvoted</span>
            <span className="ds-utab">Saved</span>
          </div>
        </Card>
      </section>

      <section className="ds-section">
        <SectionHeader title="Inputs" />
        <Card className="flex flex-col gap-4 md:max-w-xl">
          <label className="ds-search"><Search size={18} /><input placeholder="Search anything..." /></label>
          <div className="flex flex-col gap-2">
            <span className="ds-field-label">Project name</span>
            <input className="ds-input" placeholder="Type here" />
          </div>
          <textarea className="ds-textarea" rows={3} placeholder="What's on your mind?" />
        </Card>
      </section>

      <section className="ds-section">
        <SectionHeader title="Avatars and icons" />
        <Card className="flex flex-wrap items-end gap-6">
          {(["xs", "sm", "md", "lg", "xl", "2xl"] as const).map((s) => (
            <div key={s} className="flex flex-col items-center gap-2">
              <Avatar src={avatarUrl("shiny.jpg")} size={s} />
              <span className="ds-caption">{s}</span>
            </div>
          ))}
          <AvatarStack people={["maya.svg", "diego.svg", "priya.svg", "amara.svg", "leo.svg", "sofia.svg", "noah.svg"].map((f) => ({ src: avatarUrl(f) }))} />
          <div className="flex items-center gap-4 text-white/80">
            {[Home, Compass, Users, Mail, Bell, Bookmark].map((I, i) => <I key={i} size={22} strokeWidth={1.75} />)}
          </div>
        </Card>
        <p className="ds-meta">Icons are Lucide, 1.75 stroke: 20px in buttons and lists, 22px in the side bar.</p>
      </section>

      <section className="ds-section">
        <SectionHeader title="Cards" />
        <div className="grid gap-4 md:grid-cols-3">
          <Card hover className="flex items-center gap-4">
            <Avatar src={avatarUrl("projects/1/avatar.png")} size="xl" />
            <div className="min-w-0">
              <p className="ds-h2 truncate">StudySync</p>
              <p className="ds-meta">12 tasks · 6 members</p>
            </div>
          </Card>
          <Card className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Avatar src={avatarUrl("maya.svg")} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="ds-h3">Maya Chen</p>
                <p className="ds-meta">Product designer</p>
              </div>
              <Button size="sm">Follow</Button>
            </div>
            <p className="ds-small text-white/70">Product designer who loves design systems and tiny details.</p>
          </Card>
          <EmptyState icon={<Bookmark size={22} />} title="Nothing saved yet" body="Save posts to read them later." />
        </div>
      </section>

      <section className="ds-section">
        <SectionHeader title="Post" />
        <PostCard
          post={{
            id: "demo",
            title: "How I built a design system for a team of 7",
            body: "We had three different buttons and five shades of blue. One source of truth in Figma, tokens for color and spacing, and a weekly 15 minute design check with the developers.",
            createdAt: new Date(Date.now() - 7200000).toISOString(),
            type: "Tips & Tricks",
            tags: ["design", "figma", "ui/ux"],
            author: { username: "Shiny0907", fullName: "Shining Yu", avatar: "shiny.jpg" },
            likeCount: 3400,
            commentCount: 128,
            shareCount: 42,
          }}
        />
      </section>

      <section className="ds-section">
        <SectionHeader title="Dialogs" />
        <div className="grid gap-4 md:grid-cols-2">
          {[
            [Trash2, "This post will be deleted right away. This can't be undone.", "Delete"],
            [UserMinus, "This person's posts will no longer appear in your feed.", "Unfollow"],
          ].map(([Icon, text, cta]: any) => (
            <Card key={cta} className="flex flex-col items-center gap-4 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-danger/15 text-danger"><Icon size={24} /></div>
              <div className="flex flex-col gap-1">
                <p className="ds-h2">Are you sure?</p>
                <p className="ds-meta">{text}</p>
              </div>
              <div className="grid w-full grid-cols-2 gap-3">
                <Button variant="tertiary" size="lg">Cancel</Button>
                <Button variant="danger" size="lg">{cta}</Button>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
