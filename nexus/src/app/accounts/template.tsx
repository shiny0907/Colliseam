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
      <div id="transitionCover" className="fixed left-0 top-0 z-[100] flex h-screen w-full items-center justify-center bg-black">
        <Image className="w-36 rounded-full shadow-xl" src={NexusLogoIcon} alt="logo" />
      </div>
      {children}
    </>
  );
}
