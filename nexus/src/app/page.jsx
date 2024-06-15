"use client";
import Link from "next/link";
import Image from "next/image";

import { useEffect, useCallback } from "react";

import NavbarLanding from "./ui/components/NavbarLanding";
import SmoothScroll from "@/app/ui/components/SmoothScroll";
import Footer from "./ui/components/Footer";

import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

import { BsPlusLg } from "react-icons/bs";
import { FaPlay } from "react-icons/fa";

export default function Home() {
  return (
    <SmoothScroll>
      <main className="relative bg-bodybg font-futura text-white">
        <NavbarLanding />

        <header className="relative flex items-center justify-center min-h-[86vh]">
          {/* Grid Lines */}
          {["left-16", "right-16", "-bottom-12 left-0 w-full h-[1px] top-auto"].map((str) => (
            <div key={str} className={`w-[1px] h-[110vh] bg-white opacity-5 absolute top-0 ${str}`}></div>
          ))}

          <div className="relative text-center flex flex-col items-center w-[60%] mt-24">
            {/* Stars */}
            {[
              { top: "0", left: "0" },
              { top: "0", right: "0" },
              { bottom: "0", right: "0" },
              { bottom: "0", left: "0" },
            ].map((position, index) => (
              <BsPlusLg
                key={index}
                className={`opacity-20 scale-y-125 absolute ${Object.keys(position)[0]}-${Object.values(position)[0]} ${Object.keys(position)[1]}-${
                  Object.values(position)[1]
                }`}
              />
            ))}

            <h1 className="font-fira font-extrabold text-5xl xl:text-6xl leading-tight whitespace-nowrap">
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
          <div className="bg-blackLight mx-auto w-[70%] rounded-3xl relative h-screen">
            <h1 className="font-fira font-extrabold text-6xl absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">Play Reel</h1>
            {/* Add Video Here */}
          </div>
        </section>
      </main>
    </SmoothScroll>
  );
}
