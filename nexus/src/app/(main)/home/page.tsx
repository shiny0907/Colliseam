import { Metadata } from "next";

import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";
import RightPanel from "./components/rightpanel";
import HomeDashboard from "@/app/(main)/home/home_choices/HomeDashboard";

export const metadata: Metadata = {
  title: "Colliseam",
  description: "Colliseam | Home",
};

export default function Home() {
  return (
    // <div className="h-full w-full">
      <HomeDashboard />
    // </div>
  );
}

function Feed() {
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
