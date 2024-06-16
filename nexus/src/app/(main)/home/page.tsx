// import { Metadata } from "next";

import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";
import CreatePost from "@/app/(main)/ui/functionality/createpost";
import CreateCommunity from "@/app/(main)/ui/functionality/createcommunity";

// export const metadata: Metadata = {
//   title: "Nexus | Home",
//   description:
//     "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
// };

export default function Home() {
  return (
    <div className="flex flex-grow justify-center">
      <div className="h-max px-[5%] md:px-0 md:border-x border-borderColor overflow-x-hidden w-full max-w-[750px] md:w-4/5">
        <Feed />
      </div>
      <div className="right-0 hidden md:flex flex-shrink max-w-80 justify-center">
        <RightPanel />
      </div>
    </div>
  );
}
