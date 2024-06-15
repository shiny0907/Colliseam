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

import { FaPlay } from "react-icons/fa";

export default function Home() {
  return (
    <div className="bg-bodybg font-futura text-white">
      <NavbarLanding />
      <SmoothScroll>
        <main className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="font-fira text-6xl">
              Nexus: Where <span>Developers</span> <br /> and <span>Designers</span> Unite
            </h1>
            <p className="my-4">
              Find Projects, Share Knowledge, and <br /> Get Answers to Your Questions
            </p>
            <div className="flex justify-center gap-4">
              <Link href="/accounts/login" className="py-3 px-5 bg-white rounded-full text-black">
                Sign In
              </Link>
              <button className="flex items-center gap-2 py-3 px-5 bg-blackLight rounded-full">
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
