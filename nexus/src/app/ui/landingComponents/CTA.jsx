"use client";
// The last call to sign up, above the footer: the headline with a row of members' faces, then a line and two
// design system buttons (large): sign up, or back to the top.
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useLenis } from "@studio-freight/react-lenis";
import { Button } from "@/ui/ds";
import { asset } from "@/lib/asset";

const MEMBERS = [1, 2, 3, 4, 5].map((n) => asset(`/images/landing/member-${n}.svg`));

const CTA = () => {
  const lenis = useLenis();
  const toTop = () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }));

  return (
    <section className="lp-section">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-baseline lg:justify-between lg:gap-10">
        <div>
          <h2 className="lp-h2 mb-6">Start a project, or join one</h2>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
            <div className="flex shrink-0 -space-x-3">
              {MEMBERS.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  width={48}
                  height={48}
                  className="relative size-11 rounded-full border-2 border-[#111] bg-white/10"
                  style={{ zIndex: MEMBERS.length - i }}
                />
              ))}
            </div>
            <p className="lp-small text-balance">Developers, designers, and people still deciding which</p>
          </div>
        </div>

        <article className="max-w-2xl lg:w-1/2 lg:max-w-none">
          <p className="lp-lead mb-8">
            Tell us what you do and how many hours you have. We’ll show you the teams that need someone like you.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Button href="/signup" size="lg">
              Get started <ArrowUpRight size={18} strokeWidth={2.25} />
            </Button>
            <Button type="button" variant="tertiary" size="lg" onClick={toTop}>
              Back to top <ArrowUp size={18} strokeWidth={2.25} />
            </Button>
          </div>
        </article>
      </div>
    </section>
  );
};

export default CTA;
