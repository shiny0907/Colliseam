import Link from "next/link";

import NavbarLanding from "./ui/components/NavbarLanding";
import SmoothScroll from "@/app/ui/components/SmoothScroll";

import { BsPlusLg } from "react-icons/bs";
import { FaPlay } from "react-icons/fa";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="relative bg-bodybg font-futura text-white">
        <div className="w-full h-[1px] bg-white opacity-5 absolute top-12 left-1/2 -translate-x-1/2"></div>
        <NavbarLanding />

        <header className="relative flex items-center justify-center min-h-[86vh]">
          {/* Grid Lines */}
          {["left-16", "right-16", "-bottom-12 left-0 w-full h-[1px] top-auto"].map((customClass) => (
            <div key={customClass} className={`w-[1px] h-[110vh] bg-white opacity-5 absolute top-0 ${customClass}`}></div>
          ))}

          <div className="relative text-center flex flex-col items-center w-[60%] mt-24">
            {/* Stars */}
            {["-top-3 -left-3", "-top-3 -right-3", "bottom-0 -right-3", "bottom-0 -left-3"].map((customClass) => (
              <BsPlusLg key={customClass} className={`opacity-20 scale-y-125 absolute ${customClass}`} />
            ))}

            <h1 className="font-fira font-extrabold leading-tight whitespace-nowrap text-6xl 2xl:text-7xl 3xl:text-8xl">
              Nexus: Where <span className="bgOnText">Developers</span> <br /> and <span className="bgOnText">Designers</span> Unite
            </h1>
            <p className="my-10 font-semibold text-gray text-xl xl:text-2xl">
              Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
            </p>
            <div className="flex justify-center font-semibold gap-4">
              <Link href="/accounts/login" className="button bg-white text-black">
                Sign In
              </Link>
              <button className="button gap-2 bg-blackLight">
                <FaPlay />
                Play Reel
              </button>
            </div>
          </div>
        </header>

        <section>
          <div className="bg-blackLight mx-auto w-[70%] rounded-3xl relative h-[80vh] overflow-hidden">
            <h1 className="z-10 cursor-pointer font-fira gap-6 flex items-center font-extrabold text-7xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              PLAY <FaPlay className="h-16 w-32 py-5 bg-white text-black rounded-full" /> REEL
            </h1>
            <video src="/exampleVid.mp4" className="w-full h-full object-cover" autoPlay muted controls loop preload="none">
              Your browser does not support the video tag.
            </video>
          </div>
        </section>

        <section className="mt-24">
          <h1 className="font-fira text-4xl">Discover Collaborative Projects</h1>

          <h2 className="font-fira text-3xl bgOnText w-fit">Transform Ideas Into Reality</h2>
          <p>
            At Nexus, we provide a platform for developers and designers to come together and work on exciting projects. Our focus is on learning and
            growth, offering both small and large projects, some paid and some for the experience.
          </p>
        </section>
      </main>
    </SmoothScroll>
  );
}
