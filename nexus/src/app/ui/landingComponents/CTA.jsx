import Link from "next/link";
import SpecialButton from "./SpecialButton";
import { BiArrowBack } from "react-icons/bi";

import { Avatar, AvatarGroup } from "@heroui/react";

const CTA = () => {
  return (
    <section className="mb-24 px-10">
      <div className="flex justify-between">
        <div>
          <h1 className="font-mont text-[2.4vw] font-semibold">Start Collaborating Today</h1>

          <AvatarGroup className="AvatarGroup pointer-events-none" max={4}>
            {["", "", "", "", "", "", ""].map((index) => (
              <Avatar key={index} src={`https://avatar.iran.liara.run/public`} />
            ))}
          </AvatarGroup>
        </div>

        <article className="w-2/5">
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

            <Link href="/signup">
              <SpecialButton borderWidth="border" bgColor="tranparent" borderColor="border-primary" textColor="text-primary">
                Back To Top
              </SpecialButton>
            </Link>
          </div>
        </article>
      </div>
    </section>
  );
};

export default CTA;
