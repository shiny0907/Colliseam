import Link from "next/link";
import SpecialButton from "./SpecialButton";
import { BiArrowBack } from "react-icons/bi";

import { Avatar, AvatarGroup } from "@heroui/react";
// import { useLenis } from "@studio-freight/react-lenis/types";

const CTA = () => {
  // const lenis = useLenis();

  return (
    <section className="my-[30vh] px-10">
      <div className="flex justify-between">
        <div>
          <h1 className="font-mont mb-4 text-[2.4vw] font-semibold">Start Collaborating Today</h1>

          <AvatarGroup isBordered className="AvatarGroup pointer-events-none" max={4}>
            {["", "", "", "", "", "", ""].map((_, index) => (
              <Avatar key={index} src={`https://avatar.iran.liara.run/public`} />
            ))}
          </AvatarGroup>
        </div>

        <article className="mt-4 w-2/5">
          <p className="mb-12 text-2xl text-white/75">
            Join Colliseam today and take the first step toward building your portfolio, finding the right collaborators, and turning your ideas into
            real projects.
          </p>

          <div className="flex items-center gap-2">
            <Link href="/signup">
              <SpecialButton icon={<BiArrowBack className="size-4 rotate-[140deg] xl:size-5 2xl:size-7 3xl:size-10 4xl:size-12" />}>
                Get Started
              </SpecialButton>
            </Link>

            <div>
              <SpecialButton bgColor="bg-blackLight" textColor="text-white">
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
