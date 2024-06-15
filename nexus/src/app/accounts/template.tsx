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
    <div>
      <div id="banner-1" className="z-[99999] flex items-center justify-center h-screen bg-primary fixed top-0 left-0 w-full">
        <Image className="rounded-full shadow-xl" src={NexusLogoWebp} alt="logo" />
      </div>
      {children}
    </div>
  );
}
