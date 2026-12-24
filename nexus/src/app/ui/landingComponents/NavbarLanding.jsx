"use client";
// The landing page's top bar: the logo, the sections of the page, then Sign in and Get started.
// It hides while you scroll down and comes back when you scroll up, dark and blurred once off the top.
// On phones the sections fold into a menu.
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import ColliseamLogo from "public/brand/c_logo-withtextnbk.svg";

import { useLenis } from "@studio-freight/react-lenis";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";

export const LANDING_SECTIONS = [
  { label: "Why Colliseam", id: "whyus" },
  { label: "Features", id: "features" },
  { label: "Contact", id: "contact" },
];

// scroll to a section of the landing page, under the bar
export function useGoToSection() {
  const lenis = useLenis();
  return (id) => {
    if (lenis) lenis.scrollTo("#" + id, { offset: -72 });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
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
        className={`flex w-full items-center justify-between border-b px-6 py-3 transition-colors duration-300 md:px-10 3xl:py-5 ${
          scrolled || open ? "border-white/10 bg-black/70 backdrop-blur-md" : "border-transparent"
        }`}
      >
        <button
          type="button"
          onClick={() => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
          aria-label="Colliseam, back to the top"
          className="shrink-0"
        >
          <Image className="h-8 w-auto 2xl:h-11 3xl:h-16" src={ColliseamLogo} alt="Colliseam" priority />
        </button>

        <ul className="hidden items-center gap-1 md:flex">
          {LANDING_SECTIONS.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => go(s.id)}
                className="rounded-full px-4 py-2 text-sm font-medium text-white/70 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary xl:text-base 2xl:text-lg 3xl:text-2xl"
              >
                {s.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <Link
            href="/login"
            className="hidden rounded-full px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:text-white sm:block xl:text-base 2xl:text-lg 3xl:text-2xl"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-primaryHover xl:text-base 2xl:px-6 2xl:py-2.5 2xl:text-lg 3xl:text-2xl"
          >
            Get started
          </Link>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="grid size-10 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/[0.06] hover:text-white md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="border-b border-white/10 bg-black/90 px-6 pb-6 pt-2 backdrop-blur-md md:hidden">
          <ul className="flex flex-col">
            {LANDING_SECTIONS.map((s) => (
              <li key={s.id}>
                <button type="button" onClick={() => go(s.id)} className="w-full py-3 text-left text-lg font-medium text-white/80 hover:text-white">
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
          <Link href="/login" className="mt-3 block rounded-full border border-white/15 py-3 text-center font-medium text-white sm:hidden">
            Sign in
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default NavbarLanding;
