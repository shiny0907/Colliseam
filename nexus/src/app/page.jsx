"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

import NavbarLanding from "./ui/components/NavbarLanding";
import SmoothScroll from "@/app/ui/components/SmoothScroll";

import NexusLogoIcon from "../../public/nexusbrand/logoIconTransparentBg.svg";
import lineIcon1 from "../../public/icons/landing-idea.png";
import lineIcon2 from "../../public/icons/landing-people.png";
import lineFirstSection from "../../public/images/lineFirstSection.svg";
import lineStopFirstSection from "../../public/images/lineStopFirstSection.svg";

import { BsPlusLg } from "react-icons/bs";
import { FaPlay } from "react-icons/fa";

import { animatePageIn } from "@/utils/animations";

export default function Home() {
  useEffect(() => {
    setTimeout(() => {
      animatePageIn();
    }, 100);
  }, []);

  return (
    <SmoothScroll>
      <div id="transitionCover" className="z-[1000] overflow-hidden bg-black fixed top-0 left-0 w-full h-screen">
        <Image
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-xl p-4 bg-[#1e1e1e] w-36 duration-400"
          src={NexusLogoIcon}
          alt="logo"
        />
      </div>
      <main className="relative bg-bodybg font-futura text-white pb-[100rem]">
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
              Nexus: Where <span className="gra-blueToCyan">Developers</span> <br /> and <span className="gra-blueToCyan">Designers</span> Unite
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
            <h1 className="font-fira z-10 cursor-pointer gap-6 flex items-center font-extrabold text-7xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              PLAY <FaPlay className="h-16 w-32 py-5 bg-white text-black rounded-full" /> REEL
            </h1>
            <video src="/exampleVid.mp4" className="w-full h-full object-cover" autoPlay muted loop preload="none">
              Your browser does not support the video tag.
            </video>
          </div>
        </section>

        <section className="relative mt-24 mx-16">
          <div className="relative mb-12">
            {/* Line Icon */}
            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 bg-primary p-2 w-fit rounded-xl">
              <Image src={lineIcon1} className="size-8" />
            </span>
            <h1 className="ml-10  font-fira text-4xl">Discover Collaborative Projects</h1>
          </div>

          <div className="relative pt-16 pb-44">
            {/* Line */}
            <span className="absolute h-full top-0 left-0 -translate-x-1/2">
              <Image src={lineFirstSection} className="h-full w-auto scale-x-[1.3] origin-top" />
            </span>
            <div className="relative">
              {/* Line Stop */}
              <span className="absolute top-1/2 -left-[2px] -translate-y-[20%] h-full w-auto">
                <Image src={lineStopFirstSection} className="size-8" />
              </span>
              <h1 className="bgOnText gra-blueToPurple font-fira text-5xl bgOnText w-fit ml-20">Transform Ideas Into Reality</h1>
            </div>

            <p className="ml-20 text-white opacity-70 mt-4 w-2/5">
              At Nexus, we provide a platform for developers and designers to come together and work on exciting projects. Our focus is on learning
              and growth, offering both small and large projects, some paid and some for the experience.
            </p>
          </div>
        </section>
      </main>
    </SmoothScroll>
  );
}
