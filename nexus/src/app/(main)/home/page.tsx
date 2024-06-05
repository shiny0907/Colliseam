// import { Metadata } from "next";
'use client'

import { useVisibility } from "@/app/(main)/ui/statemanagement/VisibilityContext";

import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";

import CreatePost from '@/app/(main)/ui/functionality/createpost'
import CreateCommunity from "@/app/(main)/ui/functionality/createcommunity";


// export const metadata: Metadata = {
//   title: "Nexus | Home",
//   description:
//     "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
// };

export default function Home() {

  const { isVisible } = useVisibility();

  return (
    <div className="flex flex-grow justify-center">
      <div className="h-max px-[5%] md:px-4 overflow-x-hidden w-full max-w-[750px] md:w-4/5">
        <Feed />
      </div>

      {isVisible && (
        <div className="hidden md:flex flex-shrink max-w-80 justify-center">
          <CreatePost />
        </div>
      )}

      {
        !isVisible && (
          <div className="hidden md:flex flex-shrink max-w-80 justify-center">
            <CreateCommunity />
          </div>
        )
      }

      <div className="right-0 hidden md:flex flex-shrink max-w-80 justify-center">
        <RightPanel />
      </div>
    </div>
  );
}
