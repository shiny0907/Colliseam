"use client";
// The landing page's footer: the newsletter sign-up, links to the product, the company and the legal pages,
// then the copyright and the social links, over the big Colliseam wordmark.
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { FaLinkedinIn, FaFacebookF, FaXTwitter } from "react-icons/fa6";

import { btnClass } from "@/ui/ds";
import { ScreenFitText } from "./ScreenFitText";
import { useGoToSection } from "./NavbarLanding";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Links with no href are the idea of a page a product like this would have; there's no page yet, so they show as
// plain text marked Soon instead of a link that does nothing (and the social accounts the same way).
const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Features", section: "features" },
      { label: "Discover projects", href: "/projects/discover" },
      { label: "Community", href: "/community" },
      { label: "Changelog" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help center" },
      { label: "Guidelines" },
      { label: "Design system", href: "/design-system" },
      { label: "Blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", section: "whyus" },
      { label: "Careers" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacypolicy" },
      { label: "Terms of Service", href: "/termsofservice" },
    ],
  },
];

const SOCIAL = [
  { label: "Colliseam on LinkedIn", icon: <FaLinkedinIn /> },
  { label: "Colliseam on Facebook", icon: <FaFacebookF /> },
  { label: "Colliseam on X", icon: <FaXTwitter /> },
];

const linkClass = "lp-small w-fit py-1 text-left transition-colors hover:text-white";

const Footer = () => {
  const goTo = useGoToSection();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useState(false);

  const join = (e) => {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError("Enter an email address, like you@example.com.");
    setError("");
    setJoined(true);
  };

  return (
    <footer id="contact" className="lp-x border-t border-white/15 bg-[#151515] pt-14 lg:pt-20">
      <div className="grid grid-cols-1 gap-12 xl:grid-cols-[1fr_1.4fr] xl:gap-16">
        <div>
          <h2 className="lp-h2">One email a month</h2>
          <p className="lp-body mt-3 max-w-md">Projects looking for people, what teams finished, and what we changed in the app.</p>

          {joined ? (
            <p className="lp-body mt-6 flex items-center gap-2 text-[#4ADE80]">
              <Check size={18} /> You’re on the list.
            </p>
          ) : (
            <form onSubmit={join} noValidate className="mt-6 max-w-md">
              <div className={`flex items-center gap-2 rounded-full border bg-black/40 p-1.5 pl-5 transition-colors focus-within:border-white/40 ${error ? "border-[#FF8080]" : "border-white/15"}`}>
                <label htmlFor="newsletter-email" className="sr-only">
                  Your email
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={email}
                  onChange={(e) => (setEmail(e.target.value), setError(""))}
                  className="min-w-0 flex-1 bg-transparent text-base text-white outline-none placeholder:text-white/40"
                  placeholder="you@example.com"
                  aria-invalid={!!error}
                  aria-describedby={error ? "newsletter-error" : undefined}
                />
                <button type="submit" className={btnClass("secondary", "md", false, "gap-1.5")}>
                  Subscribe <ArrowUpRight size={16} strokeWidth={2.25} />
                </button>
              </div>
              {error && (
                <p id="newsletter-error" className="mt-2 pl-5 text-sm text-[#FF8080]">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-4 sm:gap-x-8">
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-1.5">
              <h3 className="lp-label mb-1">{col.title}</h3>
              {col.links.map((l) =>
                l.section ? (
                  <button key={l.label} type="button" onClick={() => goTo(l.section)} className={linkClass}>
                    {l.label}
                  </button>
                ) : !l.href ? (
                  <span key={l.label} className="lp-small flex w-fit items-center gap-2 py-1 text-white/40">
                    {l.label}
                    <span className="rounded-full bg-white/[0.08] px-2 py-0.5 text-[10px] font-semibold uppercase leading-4 tracking-wider text-white/60">Soon</span>
                  </span>
                ) : (
                  <Link key={l.label} href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 flex flex-col-reverse gap-5 border-t border-white/10 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="lp-small">© {new Date().getFullYear()} Colliseam. For developers and designers starting out.</p>
        <div className="flex gap-2">
          {SOCIAL.map((s) => (
            <span
              key={s.label}
              role="img"
              aria-label={s.label + ", coming soon"}
              title="Coming soon"
              className="grid size-9 place-items-center rounded-full border border-white/10 text-white/40"
            >
              {s.icon}
            </span>
          ))}
        </div>
      </div>

      <ScreenFitText />
    </footer>
  );
};

export default Footer;
