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
    <div className="bg-bodybg font-futura text-white">
      <NavbarLanding />
      <SmoothScroll>
        <main className="flex items-end justify-center min-h-[75vh]">
          <div className="relative text-center w-[60%]">
            <BsPlusLg className="opacity-20 scale-y-125 absolute top-0 left-0" />
            <BsPlusLg className="opacity-20 scale-y-125 absolute top-0 right-0" />
            <BsPlusLg className="opacity-20 scale-y-125 absolute bottom-0 right-0" />
            <BsPlusLg className="opacity-20 scale-y-125 absolute bottom-0 left-0" />

            <h1 className="font-fira font-extrabold text-6xl leading-tight">
              Nexus: Where <span className="bgOnText">Developers</span> <br /> and <span className="bgOnText">Designers</span> Unite
            </h1>
            <p className="my-10 font-semibold text-gray text-2xl">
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
        </main>
      </SmoothScroll>
    </div>
  );
}
