"use client";
// The last call to sign up, above the footer: the headline with a row of members' faces, then a line and two buttons.
import Link from "next/link";
import SpecialButton from "./SpecialButton";
import { BiArrowBack } from "react-icons/bi";
import { useLenis } from "@studio-freight/react-lenis";

const MEMBERS = [1, 2, 3, 4, 5].map((n) => `/images/landing/member-${n}.svg`);
const iconClass = "size-4 xl:size-5 2xl:size-7 3xl:size-10 4xl:size-12";

const CTA = () => {
  const lenis = useLenis();
  const toTop = () => (lenis ? lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }));

  return (
    <section className="my-[30vh] px-6 md:px-10">
      <div className="flex flex-col gap-10 md:flex-row md:justify-between">
        <div>
          <h2 className="font-display mb-6 text-4xl font-bold md:text-[2.4vw] md:leading-tight">Start Collaborating Today</h2>

          <div className="flex items-center gap-4">
            <div className="flex -space-x-3">
              {MEMBERS.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  width={48}
                  height={48}
                  className="relative size-11 rounded-full border-2 border-[#111] bg-white/10 2xl:size-14"
                  style={{ zIndex: MEMBERS.length - i }}
                />
              ))}
            </div>
            <p className="text-sm text-white/60 xl:text-base 2xl:text-lg">Developers and designers are building together</p>
          </div>
        </div>

        <article className="md:mt-2 md:w-2/5">
          <p className="mb-10 text-xl text-white/75 md:text-2xl">
            Join Colliseam today and take the first step toward building your portfolio, finding the right collaborators, and turning your ideas into
            real projects.
          </p>

          <div className="flex items-center gap-3">
            <Link href="/signup">
              <SpecialButton icon={<BiArrowBack className={`${iconClass} rotate-[140deg]`} />}>Get Started</SpecialButton>
            </Link>
            <div onClick={toTop}>
              <SpecialButton bgColor="bg-blackLight" textColor="text-white" icon={<BiArrowBack className={`${iconClass} rotate-90`} />}>
                Back To Top
              </SpecialButton>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};

export default CTA;
