import { Metadata } from "next";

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
        <div className="w-full p-4 border-b border-blackLight flex-col gap-2">
          <div className="w-full h-[48px] flex gap-2">
            {/* later get the avatar from the user's profile */}
          {/* <Image src={ShinyAvatar} className="w-[48px] h-[48px] rounded-[500px]" alt="Avtr"/> */}
            <div className=" w-full">
              <h2 className="text-white font-semibold text-base">Shiny0907</h2>
              <div className="flex gap-1">
                <h2 className="text-white font-normal rounded-full text-xs px-2 py-[3px] bg-primary">Type of Post</h2>
                <h2 className="text-white font-normal rounded-full text-xs px-2 py-[3px] bg-blackLighter">+ Add Tags</h2>
                <h2 className="text-white/60 font-normal rounded-full text-xs py-[3px]">Max 5 Tags</h2>
              </div>
            </div>
          </div>
          <div className="flex-col gap-y-2 w-full pt-5">
            <h2 className="text-white/60 font-semibold text-sm mb-3 cursor-pointer">Title (Optional)</h2>
            <h2 className="text-white/60 font-normal text-sm cursor-pointer">Write Something...</h2>
          </div>
          {/* <div className="flex gap-5 w-full">
            <Image src={Image2Add} width={25} height={25} className="w-[25px] h-[25px]" alt="Add Icon"/>
            <Image src={Image3Smily} width={25} height={25} className="w-[25px] h-[25px]" alt="Smiley Face Icon"/>
            <Image src={Image1Bar} width={25} height={25} className="w-[25px] h-[25px]" alt="Chart Icon"/>
          </div> */}
        </div>
        <PersonalizedFeed />
      </div>
      <div className="w-96">
        <RightPanel />
      </div>
    </div>
  );
}
