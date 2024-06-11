"use client";

import { animatePageIn } from "@/utils/animations";
import { useEffect } from "react";

export default function Template({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    animatePageIn();
  }, []);
  return (
    <div>
      <div id="banner-1" className="z-[99999] min-h-screen bg-primary fixed top-0 left-0 w-1/4" />
      <div id="banner-2" className="z-[99999] min-h-screen bg-primary fixed top-0 left-1/4 w-1/4" />
      <div id="banner-3" className="z-[99999] min-h-screen bg-primary fixed top-0 left-2/4 w-1/4" />
      <div id="banner-4" className="z-[99999] min-h-screen bg-primary fixed top-0 left-3/4 w-1/4" />
      {children}
    </div>
  );
}
