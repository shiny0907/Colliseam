"use client";
// The landing page. Its type is the lp-* classes and its buttons the ds-btn ones, both in globals.css.
import { useEffect } from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/ui/ds";

import NavbarLanding from "./ui/landingComponents/NavbarLanding";
import AppShowcase from "./ui/landingComponents/AppShowcase";
import FeatureSec from "./ui/landingComponents/FeatureSec";
import HowItGoes from "./ui/landingComponents/HowItGoes";
import CTA from "./ui/landingComponents/CTA";
import Footer from "./ui/landingComponents/Footer";
import CustomScrollbar from "./ui/landingComponents/CustomScrollbar";
import SmoothScroll from "./ui/landingComponents/SmoothScroll";

export default function Home() {
  // The page has its own scrollbar (CustomScrollbar)
  useEffect(() => {
    document.body.classList.add("no-scrollbar");
  }, []);

  return (
    <SmoothScroll>
      <CustomScrollbar />
      <main className="relative bg-black text-white">
        <NavbarLanding />

        {/* Phones and tablets: the headline, then the words and buttons under it. Wider: side by side, low enough on
            the screen that about half of the app's window shows below. */}
        <header
          id="home"
          className="lp-x mb-6 flex flex-col gap-6 pt-28 sm:pt-32 lg:min-h-[48vh] lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:pt-24"
        >
          <h1 className="lp-h1">
            Find people
            <br />
            to build your
            <br />
            next project with
          </h1>

          <div className="flex flex-col items-start gap-4 lg:w-[35vw] lg:shrink-0 lg:items-end">
            <span className="ds-tag pointer-events-none">In early access</span>

            <p className="lp-lead max-w-2xl lg:text-right">
              Colliseam is where new developers and designers team up. Join a project that fits your skills and your week, or start your own and ask for
              the people you need.
            </p>

            <div className="my-2 flex flex-wrap items-center gap-3 lg:justify-end">
              <Button href="/signup" size="lg">
                Get started <ArrowUpRight size={18} strokeWidth={2.25} />
              </Button>
              <Button href="/projects/discover" variant="tertiary" size="lg">
                See projects
              </Button>
            </div>
          </div>
        </header>

        <AppShowcase />

        <section id="whyus" className="lp-section flex flex-col gap-5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
          <h2 className="lp-h2 lg:max-w-[12em]">Your first team is the hardest one to find</h2>

          <div className="lp-lead flex max-w-2xl flex-col gap-6 lg:w-1/2 lg:max-w-none">
            <p>
              Most projects want people who already have experience. That leaves out everyone who’s still trying to get some.
            </p>
            <p>
              We made Colliseam for them: students, recent graduates and anyone early in their career. Every project says who it’s looking for, so you
              know before you ask to join.
            </p>
          </div>
        </section>

        <FeatureSec />
        <HowItGoes />
        <CTA />
        <Footer />
      </main>
    </SmoothScroll>
  );
}
