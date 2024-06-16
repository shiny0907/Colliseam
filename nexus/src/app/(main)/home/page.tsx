// import { Metadata } from "next";
// export const metadata: Metadata = {
//   title: "Nexus | Home",
//   description:
//     "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
// };

import Feed from "./functionality/feed";
import RightPanel from "./components/rightpanel";

export default function Home() {
  return (
    <div className="flex flex-grow justify-center">
      <div className="px-[5%] md:px-0 md:border-x border-blackLight w-full max-w-[750px] md:w-4/5">
        <Feed />
      </div>
      <div className="max-w-80">
        <RightPanel />
      </div>
    </div>
  );
}
