"use client";
// The landing page's top bar: the logo, the sections of the page, then Sign in and Get started.
// It hides while you scroll down and comes back when you scroll up, dark and blurred once off the top.
// On phones and tablets the sections fold into a menu. The sections and Sign in are plain links (lp-nav); Get started is a design
// system button (ds-btn).
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { btnClass } from "@/ui/ds";

import ColliseamLogo from "public/brand/c_logo-withtextnbk.svg";

import { useLenis } from "@studio-freight/react-lenis";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";

export const LANDING_SECTIONS = [
  { label: "Why Colliseam", id: "whyus" },
  { label: "Features", id: "features" },
  { label: "How it works", id: "how" },
  { label: "Contact", id: "contact" },
];

// scroll to a section of the landing page: its title lands a little under the bar, whatever space the section has on top
export function useGoToSection() {
  const lenis = useLenis();
  return (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = parseFloat(getComputedStyle(el).paddingTop) - 104;
    if (lenis) lenis.scrollTo(el, { offset });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior: "smooth" });
  };
}

const NavbarLanding = () => {
  const lenis = useLenis();
  const goTo = useGoToSection();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setHidden(latest > prev && latest > 150 && !open);
    setScrolled(latest > 24);
  });

  useEffect(() => {
    if (!open) return;
    const close = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const go = (id) => {
    setOpen(false);
    goTo(id);
  };

  return (
    <motion.div
      variants={{ visible: { y: 0 }, hidden: { y: "-100%" } }}
      animate={hidden ? "hidden" : "visible"}
      transition={{ duration: 0.3 }}
      className="fixed left-0 top-0 z-[200] w-full"
    >
      <nav
        className={`flex w-full items-center justify-between border-b lp-x py-3 transition-colors duration-300 ${
          scrolled || open ? "border-white/10 bg-black/70 backdrop-blur-md" : "border-transparent"
        }`}
      >
        <button
          type="button"
          onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
          aria-label="Colliseam, back to the top"
          className="shrink-0"
        >
          <Image className="h-8 w-auto md:h-9" src={ColliseamLogo} alt="Colliseam" priority />
        </button>

        <ul className="hidden items-center gap-8 lg:flex xl:gap-10">
          {LANDING_SECTIONS.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => go(s.id)} className="lp-nav py-2">
                {s.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <Link href="/login" className="lp-nav hidden py-2 sm:block">
            Sign in
          </Link>
          <Link href="/signup" className={btnClass("primary", "lg", false, "max-sm:h-10 max-sm:px-4")}>
            Get started
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid size-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white lg:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-b border-white/10 bg-black/90 px-6 pb-6 pt-2 backdrop-blur-md md:px-10 lg:hidden">
          <ul className="flex flex-col">
            {LANDING_SECTIONS.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => go(s.id)} className="lp-body w-full py-3 text-left hover:text-white">
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
          <Link href="/login" className={btnClass("outline", "lg", true, "mt-3 sm:hidden")}>
            Sign in
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default NavbarLanding;
