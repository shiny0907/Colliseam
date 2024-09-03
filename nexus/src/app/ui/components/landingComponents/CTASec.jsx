import { useLenis } from "@studio-freight/react-lenis";

import Link from "next/link";
import SpecialButton from "./SpecialButton";

const CTASec = () => {
  const lenis = useLenis();

  return (
    <section className="mx-auto flex h-screen flex-col items-center justify-center gap-16">
      <h1 className="font-fira whitespace-nowrap text-center text-5xl font-extrabold leading-tight">
        Why Wait? Join Nexus <span className="gra-blueToCyan">Today!</span>
      </h1>

      <p className="text-pretty text-center text-3xl text-white/75">
        Nexus isn’t just another platform—it’s the key to unlocking your creative <br />
        potential and turning ideas into reality.
      </p>

      <div className="flex justify-center gap-4 font-bold">
        <Link href="/accounts/login">
          <SpecialButton>Join Now</SpecialButton>
        </Link>
        <div onClick={() => lenis.scrollTo(0)}>
          <SpecialButton darkBtn>Back To Top</SpecialButton>
        </div>
      </div>
    </section>
  );
};

export default CTASec;
