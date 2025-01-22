import { Metadata } from "next";

import CreatePostHome from "./components/createPostHome";
import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";
import RightPanel from "./components/rightpanel";

import Image from "next/image";
// import Image1Bar from "../../../../public/images/post-chartsqr.png";
// import Image2Add from "../../../../public/images/post-imgadd.png";
// import Image3Smily from "../../../../public/images/post-smileyface.png";
// import ShinyAvatar from "../../../../public/images/post-shinyavtr.webp";

export const metadata: Metadata = {
  title: "Nexus | Home",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default function Home() {
  return (
    <div className="flex flex-grow justify-center">
      <div className="w-full max-w-[750px] border-blackLight md:w-4/5 md:border-x md:px-0">
        <nav className="sticky top-0 z-20 flex justify-between border-b border-blackLight bg-black font-bold text-white">
          <button className="text-bold flex w-1/2 items-center justify-center py-5 duration-200 hover:text-white/75">For you</button>
          <button className="flex w-1/2 items-center justify-center py-5 text-white/50 duration-200 hover:text-white/75">Following</button>
        </nav>
        {/* <CreatePostHome /> */}
        <PersonalizedFeed />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
