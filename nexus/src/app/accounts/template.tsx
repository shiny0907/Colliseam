"use client";

import { animatePageIn } from "@/utils/animations";
import { useEffect } from "react";
import Image from "next/image";
import NexusLogoIcon from "../../../public/nexusbrand/logoIconTransparentBg.svg";

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    animatePageIn();
  }, []);
  return (
    <>
      <div id="transitionCover" className="z-[100] overflow-hidden bg-black fixed top-0 left-0 w-full h-screen">
        <Image
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full shadow-xl p-4 bg-[#1e1e1e] w-36 duration-400"
          src={NexusLogoIcon}
          alt="logo"
        />
      </div>
      {children}
    </>
  );
}
