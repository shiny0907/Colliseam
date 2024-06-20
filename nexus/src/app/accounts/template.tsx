"use client";

import { animatePageIn } from "@/utils/animations";
import { useEffect } from "react";
import Image from "next/image";
import NexusLogoWebp from "../../../public/nexusbrand/logoIconTransparentBg.svg";

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    animatePageIn();
  }, []);
  return (
    <>
      <div id="transitionCover" className="z-[99999] flex items-center justify-center bg-black fixed top-0 left-0 w-full h-screen">
        <Image className="rounded-full shadow-xl p-4 bg-[#1e1e1e] w-60" src={NexusLogoWebp} alt="logo" />
      </div>
      {children}
    </>
  );
}
